export class EnvironmentService {
  public static getCoreServerHost() {
    return import.meta.env.VITE_CORE_BASE_URL ?? "http://localhost:3003/api";
    // return "http://localhost:3003/api";
  }

  public static getServerHost() {
    return import.meta.env.VITE_AMAZING_BASE_URL ?? "http://localhost:8080";
  }
}
