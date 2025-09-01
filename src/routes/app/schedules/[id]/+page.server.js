// No server-side loading - let the client handle it
export async function load({ params }) {
  return {
    scheduleId: params.id
  };
}
