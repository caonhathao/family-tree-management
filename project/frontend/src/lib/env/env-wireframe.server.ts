/**
 * Helper server-only để đọc cờ mock wireframe.
 *
 * `EnvConfig.wireframeMocks` được evaluate lúc module load và luôn là `false`
 * trong browser bundle (vì `envData` chỉ được parse ở server branch). Vì vậy
 * component client không thể tự biết mình đang ở mock mode hay không — nếu
 * không, nút Google vẫn hiện ra trong mock mode.
 *
 * Cách đúng: server component gọi helper này rồi truyền kết quả xuống client
 * component qua prop. File này KHÔNG được import từ client component.
 *
 * Đọc `process.env.FEATURE_WIREFRAME_MOCKS` trực tiếp (không qua
 * `EnvConfig`) vì `EnvConfig` đã bị đóng băng theo môi trường lúc module load
 * và không phân biệt được server/client trong cùng một bundle.
 */
export function isWireframeMockMode(): boolean {
  return process.env.FEATURE_WIREFRAME_MOCKS === "1";
}
