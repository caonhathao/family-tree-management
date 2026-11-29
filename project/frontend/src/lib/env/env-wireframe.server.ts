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
 * Việc đọc literal `process.env.FEATURE_WIREFRAME_MOCKS` nằm trong
 * `env-config.lib.ts` (ràng buộc của plan: chỉ file đó được đọc literal
 * `process.env`) — file này chỉ re-export lại.
 */
export { getWireframeMockMode as isWireframeMockMode } from "./env-config.lib";

