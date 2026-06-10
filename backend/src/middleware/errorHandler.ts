import {
    Request,
    Response,
    NextFunction,
} from "express";

/**
 * Global error handling middleware.
 */
const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    console.error(
        "Unhandled application error:",
        err
    );

    res.status(500).json({
        success: false,
        message:
            err.message ||
            "Internal Server Error",
    });
};

export default errorHandler;