import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[70dvh] place-items-center px-4 py-8 text-center">
      <div className="flex w-full max-w-xl flex-col items-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 360"
          fill="none"
          className="h-[clamp(230px,46dvh,410px)] w-full drop-shadow-[0_0_32px_#ad663344]"
        >
          <path
            d="M160 13c47 26 92 32 143 38v114c0 88-58 144-143 182C75 309 17 253 17 165V51c51-6 96-12 143-38Z"
            fill="#261a12"
            stroke="#b78258"
            strokeWidth="3"
          />
          <path
            d="M160 30c43 23 85 30 126 36v99c0 79-51 124-126 164C85 289 34 244 34 165V66c41-6 83-13 126-36Z"
            stroke="#674835"
            strokeWidth="2"
          />
          <circle cx="160" cy="162" r="64" stroke="#674835" />
          <text
            x="160"
            y="178"
            textAnchor="middle"
            fill="#e8b684"
            className="font-serif text-[52px]"
          >
            404
          </text>
        </svg>

        <h1 className="mt-5 font-serif text-3xl text-[#f6e6d5] sm:text-4xl">
          Страница не найдена
        </h1>

        <Link
          href="/"
          className="mt-5 rounded-xl border border-[#92633d] bg-[#38251b] px-5 py-2.5 text-sm text-[#f4bd8e] hover:bg-[#483024] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          ← Вернуться в журнал
        </Link>
      </div>
    </section>
  );
}
