const isLocal =
    location.hostname === "127.0.0.1" ||
    location.hostname === "localhost";

const API_BASE_URL = isLocal
    ? "http://127.0.0.1:5555"
    : "";