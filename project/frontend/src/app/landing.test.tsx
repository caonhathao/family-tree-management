import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import LandingPage from "./page";

describe("LandingPage", () => {
  it("renders verbatim copy", () => {
    render(<LandingPage />);

    // header
    const logo = screen.getByRole("link", { name: "Gia phả" });
    expect(logo).toHaveAttribute("href", "/");
    const login = screen.getByRole("link", { name: "Đăng nhập" });
    expect(login).toHaveAttribute("href", "/auth?mode=login");
    const register = screen.getByRole("link", { name: "Đăng ký" });
    expect(register).toHaveAttribute("href", "/auth?mode=register");

    // hero
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent("Gìn giữ hồn cốt gia đình");
    expect(h1).toHaveTextContent("Nối dài sợi dây huyết thống");
    expect(
      screen.getByText(
        "Gia phả giúp bạn dựng cây gia đình, gắn ảnh và kỷ niệm của từng người, rồi mời người thân cùng xem và cùng viết tiếp qua từng thế hệ.",
      ),
    ).toBeInTheDocument();

    // features
    expect(
      screen.getByText("Cách Gia phả giúp bạn kết nối cội nguồn"),
    ).toBeInTheDocument();
    expect(screen.getByText("Dựng cây gia phả")).toBeInTheDocument();
    expect(screen.getByText("Kỷ niệm bên cạnh cây")).toBeInTheDocument();
    expect(screen.getByText("Cả nhà cùng dùng, an toàn")).toBeInTheDocument();

    const subItems: Array<[string, string]> = [
      [
        "Vẽ cây tự động",
        "Cha mẹ – con cái, vợ – chồng được nối tự động; kéo thả để bày theo ý cả nhà.",
      ],
      [
        "Một nút Lưu cho cả nhóm",
        "Mọi sửa đổi lưu thành một phiên bản — cả nhà cùng thấy một cây duy nhất.",
      ],
      [
        "Ảnh gắn theo từng người",
        "Ảnh hồ sơ và album nằm ngay trên cây, gắn với đúng thành viên.",
      ],
      [
        "Sự kiện gia đình",
        "Giỗ, sinh nhật, ngày kỷ niệm gắn với người — xem theo lịch của cây.",
      ],
      [
        "Mời bằng link có hạn",
        "Link mời hết hạn và thu hồi được; khách vào chỉ xem, không sửa được.",
      ],
      [
        "Lịch sử mọi thay đổi",
        "Ai sửa gì đều được ghi lại; ảnh bạn xoá nhầm còn khôi phục được trong 30 ngày.",
      ],
    ];
    for (const [title, line] of subItems) {
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByText(line)).toBeInTheDocument();
    }

    // cta / guide
    expect(
      screen.getByText("Xây cây của nhà bạn trong 4 bước"),
    ).toBeInTheDocument();
    const steps = [
      "Đăng ký tài khoản",
      "Tạo cây gia phả",
      "Thêm thành viên và quan hệ",
      "Mời người thân cùng dựng",
    ];
    for (const s of steps) {
      expect(screen.getByText(s)).toBeInTheDocument();
    }
    expect(
      screen.getByText(
        "Đăng ký tài khoản, tạo cây gia phả, thêm thành viên và quan hệ, rồi mời người thân cùng dựng — mỗi thế hệ thêm một nhánh.",
      ),
    ).toBeInTheDocument();

    const cta = screen.getByRole("link", { name: "Xem hướng dẫn từng bước" });
    expect(cta).toHaveAttribute("href", "/#huong-dan");

    const guide = document.getElementById("huong-dan");
    expect(guide).not.toBeNull();

    // footer
    expect(
      screen.getByText(
        "Gìn giữ hồn cốt gia đình, nối dài sợi dây huyết thống. Mỗi gia đình một cây — nhiều thế hệ cùng nhau viết tiếp.",
      ),
    ).toBeInTheDocument();

    // tree sample names
    const names = [
      "Nguyễn Văn Minh",
      "Trần Thị Hồng",
      "Nguyễn Văn Cường",
      "Lê Thị Lan",
      "Nguyễn Thanh Hà",
      "Nguyễn Văn Tuấn",
      "Nguyễn Minh Khôi",
    ];
    for (const n of names) {
      expect(screen.getByText(n)).toBeInTheDocument();
    }
  });
});

