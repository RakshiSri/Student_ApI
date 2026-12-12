
const { app, connectToDatabase } = require("../server");

module.exports = async function handler(req, res) {
    try {
        const requestUrl = new URL(req.url || "/", "http://localhost");
        const apiPath = requestUrl.searchParams.get("__api_path");
        let apiRequestPath = requestUrl.pathname;

        if (apiPath !== null) {
            requestUrl.searchParams.delete("__api_path");
            apiRequestPath = `/api${apiPath ? `/${apiPath}` : ""}`;
            req.url = `${apiRequestPath}${requestUrl.search}`;
        } else if (!apiRequestPath.startsWith("/api")) {
            apiRequestPath = `/api${apiRequestPath}`;
            req.url = `${apiRequestPath}${requestUrl.search}`;
        }

        if (apiRequestPath !== "/api/health") {
            await connectToDatabase();
        }

        return app(req, res);

    } catch (error) {
        console.error(
            "MongoDB connection error:",
            error instanceof Error ? error.name : "UnknownError"
        );

        res.statusCode = 503;
        res.setHeader("Content-Type", "application/json");

        return res.end(JSON.stringify({
            success: false,
            message: "Service temporarily unavailable"
        }));
    }
};
