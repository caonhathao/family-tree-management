"use client";

const SAMPLE_NAMES = [
  "Nguyễn Văn A",
  "Trần Thị B",
  "Lê Văn C",
  "Phạm Thị D",
  "Hoàng Văn E",
  "Vũ Thị F",
  "Đặng Văn G",
];

export function LandingTree() {
  return (
    <div className={"grid grid-cols-2 gap-2 text-sm sm:grid-cols-3"}>
      {SAMPLE_NAMES.map((name) => (
        <div key={name} className={"rounded-md border bg-background px-2 py-1"}>
          {name}
        </div>
      ))}
    </div>
  );
}
