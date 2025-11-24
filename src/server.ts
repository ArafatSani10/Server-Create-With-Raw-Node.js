
import http, { IncomingMessage, Server, ServerResponse } from "http"
import path, { parse } from "path";
import config from "./config";
import { RouterHandler, routes } from "./helpers/RouteHandler";
import "./routes"
import findDynamicRoute from "./helpers/dynamicRouteHandler";



const server: Server = http.createServer((req: IncomingMessage, res: ServerResponse) => {

    console.log("Server is running...")
    const method = req.method?.toUpperCase() || "";
    const path = req.url || "";

    const methodMap = routes.get(method);

    const handler: RouterHandler | undefined = methodMap?.get(path);

    if (handler) {
        handler(req, res);
    }

    else if (findDynamicRoute(method, path)) {
        const match = findDynamicRoute(method, path);
        (req as any).params = match?.params;
        match?.handler(req, res);

    }

    else {
        res.writeHead(404, {
            "content-type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            message: "Route Not found!!!",
            path
        }));
    }



});

server.listen(config.port, () => {
    console.log(`server is running on port ${config.port}`)
});


