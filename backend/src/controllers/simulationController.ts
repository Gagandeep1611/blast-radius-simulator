import { Request, Response } from "express";
import Simulation from "../models/Simulation.js";
import Service from "../models/Service.js";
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
        const failedService =
            await Service.findById(
                failedServiceId
            );

        const criticality =
            failedService?.criticality || 1;

        const severityScore =
            impactedServices.length * 2 +
            dependencyDepth * 3 +
            criticality;

        let severityLevel = "Low";

        if (severityScore >= 20) {
            severityLevel = "Critical";
        } else if (severityScore >= 15) {
            severityLevel = "High";
        } else if (severityScore >= 8) {
            severityLevel = "Medium";
        }

        const simulation = await Simulation.create({
            failedServices: [failedServiceId],

            impactedServices,

            dependencyPaths,

            affectedCount:
                impactedServices.length,

            dependencyDepth,

            severityScore,

            severityLevel,
        });

        res.status(200).json({
            success: true,

            blastRadius: {
                affectedCount:
                    impactedServices.length,
                    dependencyDepth,
                    severityScore,
                    severityLevel,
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