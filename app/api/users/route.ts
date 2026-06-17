import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { User, CreateUserDto, UpdateUserDto } from '@/types/user';

// Path to the data file
const dataFilePath = path.join(process.cwd(), 'data', 'users.json');

// Helper function to read users data
async function getUsers(): Promise<User[]> {
  try {
    const fileContents = await fs.readFile(dataFilePath, 'utf-8');
    return JSON.parse(fileContents);
  } catch (error) {
    // Return empty array if file doesn't exist
    return [];
  }
}

// Helper function to write users data
async function updateUsers(users: User[]): Promise<void> {
  await fs.writeFile(dataFilePath, JSON.stringify(users, null, 2), 'utf-8');
}

// Helper function to generate new ID
function generateId(users: User[]): number {
  if (users.length === 0) return 1;
  const maxId = Math.max(...users.map(user => user.id));
  return maxId + 1;
}

// Helper function to validate phone number
function validatePhone(phone: string): boolean {
  const phoneRegex = /^09[0-9]{9}$/;
  return phoneRegex.test(phone);
}

// Helper function to validate name
function validateName(name: string): boolean {
  return name.length >= 2 && name.length <= 50;
}

// GET request handler - fetch all users or a specific user by query param
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const phone = searchParams.get('phone');

    const users = await getUsers();

    // If ID is provided, return specific user
    if (id) {
      const userId = parseInt(id);
      if (isNaN(userId)) {
        return NextResponse.json({
          success: false,
          message: 'شناسه کاربر نامعتبر است'
        }, { status: 400 });
      }

      const user = users.find(u => u.id === userId);
      if (!user) {
        return NextResponse.json({
          success: false,
          message: 'کاربر یافت نشد'
        }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        data: user
      }, { status: 200 });
    }

    // If phone is provided, return specific user by phone
    if (phone) {
      const user = users.find(u => u.phone === phone);
      if (!user) {
        return NextResponse.json({
          success: false,
          message: 'کاربر با این شماره تلفن یافت نشد'
        }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        data: user
      }, { status: 200 });
    }

    // Return all users
    return NextResponse.json({
      success: true,
      data: users,
      count: users.length
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در دریافت اطلاعات کاربران'
    }, { status: 500 });
  }
}

// POST request handler - create a new user
export async function POST(request: NextRequest) {
  try {
    const body: CreateUserDto = await request.json();
    const { phone, firstName, lastName } = body;

    // Validate required fields
    const errors: string[] = [];

    if (!phone) {
      errors.push('شماره تلفن الزامی است');
    } else if (!validatePhone(phone)) {
      errors.push('شماره تلفن نامعتبر است. فرمت صحیح: 09XXXXXXXXX');
    }

    if (!firstName) {
      errors.push('نام الزامی است');
    } else if (!validateName(firstName)) {
      errors.push('نام باید بین ۲ تا ۵۰ کاراکتر باشد');
    }

    if (!lastName) {
      errors.push('نام خانوادگی الزامی است');
    } else if (!validateName(lastName)) {
      errors.push('نام خانوادگی باید بین ۲ تا ۵۰ کاراکتر باشد');
    }

    if (errors.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'خطا در اعتبارسنجی داده‌ها',
        errors
      }, { status: 400 });
    }

    const users = await getUsers();

    // Check if phone number already exists
    const existingUser = users.find(u => u.phone === phone);
    if (existingUser) {
      return NextResponse.json({
        success: false,
        message: 'کاربر با این شماره تلفن قبلاً ثبت شده است'
      }, { status: 409 });
    }

    // Create new user
    const newUser: User = {
      id: generateId(users),
      phone,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    users.push(newUser);
    await updateUsers(users);

    return NextResponse.json({
      success: true,
      message: 'کاربر با موفقیت ایجاد شد',
      data: newUser
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در ایجاد کاربر'
    }, { status: 500 });
  }
}

// PUT request handler - update an existing user
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'شناسه کاربر الزامی است'
      }, { status: 400 });
    }

    const userId = parseInt(id);
    if (isNaN(userId)) {
      return NextResponse.json({
        success: false,
        message: 'شناسه کاربر نامعتبر است'
      }, { status: 400 });
    }

    const body: UpdateUserDto = await request.json();
    const { phone, firstName, lastName } = body;

    const users = await getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'کاربر یافت نشد'
      }, { status: 404 });
    }

    // Validate fields if provided
    const errors: string[] = [];

    if (phone !== undefined) {
      if (!validatePhone(phone)) {
        errors.push('شماره تلفن نامعتبر است. فرمت صحیح: 09XXXXXXXXX');
      } else {
        // Check if phone number is taken by another user
        const existingUser = users.find((u, index) => u.phone === phone && index !== userIndex);
        if (existingUser) {
          errors.push('شماره تلفن قبلاً توسط کاربر دیگری ثبت شده است');
        }
      }
    }

    if (firstName !== undefined && !validateName(firstName)) {
      errors.push('نام باید بین ۲ تا ۵۰ کاراکتر باشد');
    }

    if (lastName !== undefined && !validateName(lastName)) {
      errors.push('نام خانوادگی باید بین ۲ تا ۵۰ کاراکتر باشد');
    }

    if (errors.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'خطا در اعتبارسنجی داده‌ها',
        errors
      }, { status: 400 });
    }

    // Update user
    const updatedUser: User = {
      ...users[userIndex],
      phone: phone !== undefined ? phone : users[userIndex].phone,
      firstName: firstName !== undefined ? firstName.trim() : users[userIndex].firstName,
      lastName: lastName !== undefined ? lastName.trim() : users[userIndex].lastName,
      updatedAt: new Date().toISOString()
    };

    users[userIndex] = updatedUser;
    await updateUsers(users);

    return NextResponse.json({
      success: true,
      message: 'کاربر با موفقیت به‌روزرسانی شد',
      data: updatedUser
    }, { status: 200 });

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در به‌روزرسانی کاربر'
    }, { status: 500 });
  }
}

// DELETE request handler - delete a user
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'شناسه کاربر الزامی است'
      }, { status: 400 });
    }

    const userId = parseInt(id);
    if (isNaN(userId)) {
      return NextResponse.json({
        success: false,
        message: 'شناسه کاربر نامعتبر است'
      }, { status: 400 });
    }

    const users = await getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'کاربر یافت نشد'
      }, { status: 404 });
    }

    const deletedUser = users[userIndex];
    users.splice(userIndex, 1);
    await updateUsers(users);

    return NextResponse.json({
      success: true,
      message: 'کاربر با موفقیت حذف شد',
      data: deletedUser
    }, { status: 200 });

  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در حذف کاربر'
    }, { status: 500 });
  }
}