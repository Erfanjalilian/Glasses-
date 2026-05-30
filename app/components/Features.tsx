export default function Features() {
  return (
    <section dir="rtl" className="w-full bg-white py-8">
      <div className="mx-auto w-[90%] max-w-[1200px]">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="flex flex-col items-center text-center p-4">
            <div className="rounded-full bg-cyan-50 p-3 text-cyan-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M5 7v10a2 2 0 002 2h10a2 2 0 002-2V7M9 10h.01M15 10h.01" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-gray-700">ارسال به سراسر کشور</p>
          </div>

          <div className="flex flex-col items-center text-center p-4">
            <div className="rounded-full bg-cyan-50 p-3 text-cyan-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7 21h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-gray-700">تضمین کیفیت</p>
          </div>

          <div className="flex flex-col items-center text-center p-4">
            <div className="rounded-full bg-cyan-50 p-3 text-cyan-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-gray-700">امکان بازگشت تا 7 روز</p>
          </div>
        </div>
      </div>
    </section>
  );
}
