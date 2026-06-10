import { Request, Response } from "express";

import Service from "../models/Service.js";

/**
 * Create a new service.
 */
export const createService = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      owner,
      criticality,
    } = req.body;

    const existingService =
      await Service.findOne({ name });

    if (existingService) {
      res.status(400).json({
        success: false,
        message:
          "Service already exists",
      });

      return;
    }
    
    const service =
      await Service.create({
        name,
        owner,
        criticality,
      });

    res.status(201).json({
      success: true,
      data: service,
    });
  } catch (error) {
    console.error(
      "Failed to create service:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to create service",
    });
  }
};

/**
 * Retrieve all services.
 */
export const getAllServices = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const services =
      await Service.find();

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    console.error(
      "Failed to fetch services:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch services",
    });
  }
};

/**
 * Retrieve a single service by ID.
 */
export const getServiceById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const service =
      await Service.findById(
        req.params.id
      );

    if (!service) {
      res.status(404).json({
        success: false,
        message:
          "Service not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    console.error(
      "Failed to fetch service:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch service",
    });
  }
};

/**
 * Update an existing service.
 */
export const updateService = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const service =
      await Service.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!service) {
      res.status(404).json({
        success: false,
        message:
          "Service not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    console.error(
      "Failed to update service:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update service",
    });
  }
};

/**
 * Delete a service.
 */
export const deleteService = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const service =
      await Service.findByIdAndDelete(
        req.params.id
      );

    if (!service) {
      res.status(404).json({
        success: false,
        message:
          "Service not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message:
        "Service deleted successfully",
    });
  } catch (error) {
    console.error(
      "Failed to delete service:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to delete service",
    });
  }
};