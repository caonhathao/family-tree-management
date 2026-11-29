import {
  Network,
  Save,
  Images,
  CalendarHeart,
  Link2,
  History,
} from "lucide-react";

export function LandingFeatures() {
  return (
    <section className={"mx-auto max-w-6xl px-4 py-8"}>
      <h2 className={"mb-6 text-2xl font-bold"}>
        Cách Gia phả giúp bạn kết nối cội nguồn
      </h2>
      <div className={"grid gap-4 md:grid-cols-3"}>
        <div className={"rounded-lg border p-4"}>
          <h3 className={"text-lg font-semibold"}>Dựng cây gia phả</h3>
          <p className={"text-sm text-muted-foreground"}>
            Sơ đồ sống động, cả nhà cùng thấy một phiên bản.
          </p>
          <div className={"mt-3 flex flex-col gap-3"}>
            <div>
              <div className={"flex items-center gap-2"}>
                <Network className={"h-4 w-4"} />
                <h3 className={"text-sm font-semibold"}>Vẽ cây tự động</h3>
              </div>
              <p className={"text-xs text-muted-foreground"}>
                Cha mẹ – con cái, vợ – chồng được nối tự động; kéo thả để bày
                theo ý cả nhà.
              </p>
            </div>
            <div>
              <div className={"flex items-center gap-2"}>
                <Save className={"h-4 w-4"} />
                <h3 className={"text-sm font-semibold"}>
                  Một nút Lưu cho cả nhóm
                </h3>
              </div>
              <p className={"text-xs text-muted-foreground"}>
                Mọi sửa đổi lưu thành một phiên bản — cả nhà cùng thấy một cây
                duy nhất.
              </p>
            </div>
          </div>
        </div>
        <div className={"rounded-lg border p-4"}>
          <h3 className={"text-lg font-semibold"}>Kỷ niệm bên cạnh cây</h3>
          <p className={"text-sm text-muted-foreground"}>
            Ảnh và sự kiện gắn đúng với từng thành viên.
          </p>
          <div className={"mt-3 flex flex-col gap-3"}>
            <div>
              <div className={"flex items-center gap-2"}>
                <Images className={"h-4 w-4"} />
                <h3 className={"text-sm font-semibold"}>
                  Ảnh gắn theo từng người
                </h3>
              </div>
              <p className={"text-xs text-muted-foreground"}>
                Ảnh hồ sơ và album nằm ngay trên cây, gắn với đúng thành viên.
              </p>
            </div>
            <div>
              <div className={"flex items-center gap-2"}>
                <CalendarHeart className={"h-4 w-4"} />
                <h3 className={"text-sm font-semibold"}>Sự kiện gia đình</h3>
              </div>
              <p className={"text-xs text-muted-foreground"}>
                Giỗ, sinh nhật, ngày kỷ niệm gắn với người — xem theo lịch của
                cây.
              </p>
            </div>
          </div>
        </div>
        <div className={"rounded-lg border p-4"}>
          <h3 className={"text-lg font-semibold"}>Cả nhà cùng dùng, an toàn</h3>
          <p className={"text-sm text-muted-foreground"}>
            Mời người thân, mỗi người một vai, ai cũng an tâm.
          </p>
          <div className={"mt-3 flex flex-col gap-3"}>
            <div>
              <div className={"flex items-center gap-2"}>
                <Link2 className={"h-4 w-4"} />
                <h3 className={"text-sm font-semibold"}>
                  Mời bằng link có hạn
                </h3>
              </div>
              <p className={"text-xs text-muted-foreground"}>
                Link mời hết hạn và thu hồi được; khách vào chỉ xem, không sửa
                được.
              </p>
            </div>
            <div>
              <div className={"flex items-center gap-2"}>
                <History className={"h-4 w-4"} />
                <h3 className={"text-sm font-semibold"}>
                  Lịch sử mọi thay đổi
                </h3>
              </div>
              <p className={"text-xs text-muted-foreground"}>
                Ai sửa gì đều được ghi lại; ảnh bạn xoá nhầm còn khôi phục được
                trong 30 ngày.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

