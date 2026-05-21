import axios from "axios";

export async function checkWebsite(url) {
  const startTime = Date.now();

  try {
    const response = await axios.get(url, {
      timeout: 10000,
      validateStatus: () => true
    });

    const responseTime = Date.now() - startTime;

    const isOnline = response.status >= 200 && response.status < 400;

    return {
      status: isOnline ? "online" : "offline",
      statusCode: response.status,
      responseTime,
      lastChecked: new Date().toISOString(),
      error: null
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;

    return {
      status: "offline",
      statusCode: null,
      responseTime,
      lastChecked: new Date().toISOString(),
      error: error.message
    };
  }
}