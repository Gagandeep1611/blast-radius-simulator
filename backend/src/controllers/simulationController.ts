import { Request, Response } from "express";

import Service from "../models/Service.js";
import Simulation from "../models/Simulation.js";

import {
  calculateDependencyDepth,
  getImpactedServicesWithPaths,
} from "../utils/graphUtils.js";

/**
 * Determine severity level based on the calculated score.
 */
const getSeverityLevel = (
  score: number
): string => {
  if (score >= 20) {
    return "Critical";
  }

  if (score >= 15) {
    return "High";
  }

  if (score >= 8) {
    return "Medium";
  }

  return "Low";
};

/**
 * Run a failure simulation and calculate blast radius impact.
 */
export const runSimulation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { failedServiceId } = req.body;

    // Validate failed service exists
    const failedService =
      await Service.findById(
        failedServiceId
      );

    if (!failedService) {
      res.status(404).json({
        success: false,
        message:
          "Failed service not found",
      });

      return;
    }

    // Traverse dependency graph
    const {
      impactedServices,
      dependencyPaths,
    } =
      await getImpactedServicesWithPaths(
        failedServiceId
      );

    // Calculate blast radius metrics
    const dependencyDepth =
      calculateDependencyDepth(
        dependencyPaths
      );

    const severityScore =
      impactedServices.length * 2 +
      dependencyDepth * 3 +
      failedService.criticality;

    const severityLevel =
      getSeverityLevel(
        severityScore
      );

    // Persist simulation
    const simulation =
      await Simulation.create({
        failedServices: [
          failedServiceId,
        ],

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
    console.error(
      "Simulation failed:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Simulation failed",
    });
  }
};

/**
 * Retrieve all historical simulations.
 */
export const getAllSimulations =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const simulations =
        await Simulation.find().sort({
          createdAt: -1,
        });

      res.status(200).json({
        success: true,
        count: simulations.length,
        data: simulations,
      });
    } catch (error) {
      console.error(
        "Failed to fetch simulations:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch simulations",
      });
    }
  };

/**
 * Retrieve a simulation by ID.
 */
export const getSimulationById =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const simulation =
        await Simulation.findById(
          req.params.id
        );

      if (!simulation) {
        res.status(404).json({
          success: false,
          message:
            "Simulation not found",
        });

        return;
      }

      res.status(200).json({
        success: true,
        data: simulation,
      });
    } catch (error) {
      console.error(
        "Failed to fetch simulation:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch simulation",
      });
    }
  };