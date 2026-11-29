import { Suspense } from "react";
import { cookies } from "next/headers";
import AuthContent from "./components/auth-content";
import { LoaderModule } from "@/components/shared/loader-module";
import { isWireframeMockMode } from "@/lib/env/env-wireframe.server";

/**
 * Server component: đọc cờ mock ở server rồi truyền xuống client component.
 * `EnvConfig.wireframeMocks` luôn là `false` trong browser bundle nên client
 * component không tự suy ra được — phải thread qua prop (`hideGoogle`).
 */
const AuthPage = async () => {
  // Đọc cookie để page được render động (dynamic): cờ mock phải được đọc ở
  // runtime, không được bake vào static build.
  await cookies();
  const hideGoogle = isWireframeMockMode();

  return (
    // Bọc Suspense ở cấp độ cao nhất của trang Page
    <Suspense
      fallback={
        <div className={"h-screen w-full flex items-center justify-center"}>
          <LoaderModule />
        </div>
      }
    >
      <AuthContent hideGoogle={hideGoogle} />
    </Suspense>
  );
};

export default AuthPage;

