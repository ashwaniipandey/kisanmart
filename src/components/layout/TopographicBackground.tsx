export default function TopographicBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:opacity-20"
    >
      {/* Left edge organic elevation contour waves */}
      <svg
        className="absolute -top-24 -left-44 h-[780px] w-[620px]"
        viewBox="0 0 600 800"
        fill="none"
      >
        <path
          d="M-40 90 C 120 140, 210 260, 140 390 C 70 520, 230 620, 160 760"
          stroke="#E5DFC9"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <path
          d="M-60 40 C 150 110, 270 250, 190 400 C 110 550, 290 640, 210 800"
          stroke="#ECE6D8"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M-20 150 C 90 200, 160 300, 100 410 C 40 520, 175 610, 110 740"
          stroke="#E5DFC9"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <path
          d="M-80 -10 C 190 80, 340 240, 240 420 C 140 600, 350 670, 270 830"
          stroke="#ECE6D8"
          strokeWidth="1.2"
          opacity="0.5"
        />
      </svg>

      {/* Right edge organic elevation contour waves */}
      <svg
        className="absolute top-[22%] -right-44 h-[820px] w-[640px]"
        viewBox="0 0 600 800"
        fill="none"
      >
        <path
          d="M640 70 C 480 130, 380 260, 460 400 C 540 540, 360 640, 440 780"
          stroke="#E5DFC9"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <path
          d="M660 20 C 440 100, 320 250, 410 415 C 500 580, 300 660, 390 820"
          stroke="#ECE6D8"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M620 130 C 510 185, 430 295, 495 415 C 560 535, 415 620, 485 750"
          stroke="#E5DFC9"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <path
          d="M690 -20 C 400 80, 260 245, 365 435 C 470 625, 240 695, 340 850"
          stroke="#ECE6D8"
          strokeWidth="1.2"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}
