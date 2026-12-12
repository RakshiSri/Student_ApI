
const { app, connectToDatabase } = require("../server");

module.exports = async function handler(req, res) {
    try {
        await connectToDatabase();

        const requestUrl = new URL(req.url || "/", "http://localhost");
        const apiPath = requestUrl.searchParams.get("__api_path");

        if (apiPath !== null) {
            requestUrl.searchParams.delete("__api_path");
            req.url = `/api${apiPath ? `/${apiPath}` : ""}${requestUrl.search}`;
        } else if (!requestUrl.pathname.startsWith("/api")) {
            req.url = `/api${requestUrl.pathname}${requestUrl.search}`;
        }

        return app(req, res);

    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        console.error("Error name:", error.name);

        res.statusCode = 503;
        res.setHeader("Content-Type", "application/json");

        return res.end(JSON.stringify({
            success: false,
            message: "Service temporarily unavailable"
        }));
    }
};
