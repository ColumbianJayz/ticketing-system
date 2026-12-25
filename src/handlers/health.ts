type HealthResponse = {
  statusCode: number;
  body: { status: "ok" | "error" };
};

export async function handleHealth(
  checkDatabase: () => Promise<void>,
): Promise<HealthResponse> {
  try {
    await checkDatabase();
    return { statusCode: 200, body: { status: "ok" } };
  } catch (error) {
    console.error("Database health check failed:", error);
    return { statusCode: 503, body: { status: "error" } };
  }
}
