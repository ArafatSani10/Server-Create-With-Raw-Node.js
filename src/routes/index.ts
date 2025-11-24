import { readUsers, writeUsers } from "../helpers/fileDb";
import parseBody from "../helpers/parseBody";
import addRoutes from "../helpers/RouteHandler";
import sendJson from "../helpers/sendJson";

addRoutes("GET", "/", (req, res) => {
    sendJson(res, 200, {
        message: "Hello from node js with typescript...",
        path: req.url,
    });
});


addRoutes("GET", "/api", (req, res) => {
    sendJson(res, 200, {
        message: "Api status ok",
        path: req.url,
    });
});


addRoutes("POST", "/api/users", async (req, res) => {
    try {
        const body = await parseBody(req);

        const users = readUsers() || []; // Ensuring users is an array

        // Assuming body contains the new user data, potentially including an ID
        // In a real scenario, you might want to assign a unique ID here if not present
        const newUser = {
            ...body
        };

        users.push(newUser);

        writeUsers(users);
        sendJson(res, 201, { success: true, data: newUser });
    } catch (error) {
        console.error("Error processing POST request:", error);
        sendJson(res, 400, {
            error: "Invalid request body or processing error",
            details: (error instanceof Error) ? error.message : "An unknown error occurred"
        });
    }
});


addRoutes("POST", "/api/test", async (req, res) => {
    try {
        const body = await parseBody(req);
        sendJson(res, 201, { success: true, data: body });
    } catch (error) {
        console.error("Error processing POST request:", error);
        sendJson(res, 400, {
            error: "Invalid request body or processing error",
            details: (error instanceof Error) ? error.message : "An unknown error occurred"
        });
    }
});

addRoutes("PUT", "/api/users/:id", async (req, res) => {
    try {
        const id = (req as any).params?.id;
        const body = await parseBody(req);

        const users = readUsers() || [];

        if (!id) {
            return sendJson(res, 400, {
                success: false,
                message: "Missing user ID"
            });
        }

        const index = users.findIndex((user: any) => user.id == id);

        if (index === -1) {
            return sendJson(res, 404, {
                success: false,
                message: "User not found"
            });
        }

        users[index] = {
            ...users[index],
            ...body,
            id: id // Ensure the ID remains the same
        };

        writeUsers(users);

        sendJson(res, 202, {
            success: true,
            message: `Id ${id} user updated`,
            data: users[index]
        });

    } catch (error) {
        console.error("Error processing PUT request:", error);
        sendJson(res, 500, {
            error: "Server error during update",
            details: (error instanceof Error) ? error.message : "An unknown error occurred"
        });
    }
});