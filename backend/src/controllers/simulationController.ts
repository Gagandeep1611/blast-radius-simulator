import { Request, Response } from "express";
import Simulation from "../models/Simulation.js";
import {
    getImpactedServicesWithPaths,
    calculateDependencyDepth,
} from "../utils/graphUtils.js";

export const runSimulation = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { failedServiceId } = req.body;

        const {
            impactedServices,
            dependencyPaths,
        } = await getImpactedServicesWithPaths(
            failedServiceId
        );
        const dependencyDepth =
            calculateDependencyDepth(dependencyPaths);

        const simulation = await Simulation.create({
            failedServices: [failedServiceId],
            impactedServices,
            dependencyPaths,
            affectedCount: impactedServices.length,
            dependencyDepth,
        });

        res.status(200).json({
            success: true,

            blastRadius: {
                affectedCount: impactedServices.length,
                dependencyDepth,
            },

            data: simulation,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Simulation failed",
        });
    }
};

export const getAllSimulations = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const simulations = await Simulation.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: simulations.length,
            data: simulations,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch simulations",
        });
    }
};

export const getSimulationById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const simulation = await Simulation.findById(
            req.params.id
        );

        if (!simulation) {
            res.status(404).json({
                success: false,
                message: "Simulation not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: simulation,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch simulation",
        });
    }
};