import { Request, Response } from "express";
import Dependency from "../models/Dependency.js";
import Service from "../models/Service.js";
import { hasCycle } from "../utils/graphUtils.js";

export const createDependency = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { sourceServiceId, targetServiceId } = req.body;

    if (sourceServiceId === targetServiceId) {
      res.status(400).json({
        success: false,
        message: "A service cannot depend on itself",
      });
      return;
    }

    const sourceService = await Service.findById(sourceServiceId);
    const targetService = await Service.findById(targetServiceId);

    if (!sourceService || !targetService) {
      res.status(404).json({
        success: false,
        message: "One or more services not found",
      });
      return;
    }

    const cycleExists = await hasCycle(
      sourceServiceId,
      targetServiceId
    );

    if (cycleExists) {
      res.status(400).json({
        success: false,
        message: "Circular dependency detected",
      });
      return;
    }

    const dependency = await Dependency.create({
      sourceServiceId,
      targetServiceId,
    });

    res.status(201).json({
      success: true,
      data: dependency,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create dependency",
    });
  }
};

export const getAllDependencies = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const dependencies = await Dependency.find()
      .populate("sourceServiceId", "name")
      .populate("targetServiceId", "name");

    res.status(200).json({
      success: true,
      count: dependencies.length,
      data: dependencies,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dependencies",
    });
  }
};

export const deleteDependency = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const dependency = await Dependency.findByIdAndDelete(req.params.id);

    if (!dependency) {
      res.status(404).json({
        success: false,
        message: "Dependency not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Dependency deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete dependency",
    });
  }
};