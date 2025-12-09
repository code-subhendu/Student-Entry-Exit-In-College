import { Register } from "../models/register.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";


const getStudents = asyncHandler(async (req, res) => {
    // ... (This function remains unchanged as it shows all entries)
    const students = await Register.aggregate([
        {
            $lookup: {
                from: "students",
                localField: "rollNo",
                foreignField: "rollNo",
                as: "student",
                pipeline: [
                    {
                        $project: {
                            name: 1,
                            department: 1,
                            hostel: 1,
                            contact: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: "$student"
        },
        {
            $addFields: {
                name: "$student.name",
                department: "$student.department",
                hostel: "$student.hostel",
                contact: "$student.contact"
            }
        },
        {
            $project: {
                student: 0
            }
        },
        {
            $sort: {
                inDateAndTime: -1 // Sorting by inDateAndTime since it is the new creation time
            }
        }
    ])
    if (!students) {
        throw new ApiError(400, "No students found")
    }

    return res.status(200).json(
        new ApiResponse(200, "", students)
    );
});

const getOutStudents = asyncHandler(async (req, res) => {
    const students = await Register.aggregate([
        {
            // FIX: Match records where the exit time (outDateAndTime) is NOT null
            // This shows COMPLETED In/Out cycles (students who have exited)
            $match: {
                outDateAndTime: { $ne: null }
            }
        },
        {
            $lookup: {
                from: "students",
                localField: "rollNo",
                foreignField: "rollNo",
                as: "student",
                pipeline: [
                    {
                        $project: {
                            name: 1,
                            department: 1,
                            hostel: 1,
                            contact: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: "$student"
        },
        {
            $addFields: {
                name: "$student.name",
                department: "$student.department",
                hostel: "$student.hostel",
                contact: "$student.contact"
            }
        },
        {
            $project: {
                student: 0
            }
        },
        {
            $sort: {
                inDateAndTime: -1
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(200, "", students)
    )
})

const getEntriesByDate = asyncHandler(async (req, res) => {
    // ... (This function remains unchanged as it still filters by a date range on outDateAndTime)
    const { date } = req.body;

    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 1);

    const students = await Register.aggregate([
        {
            $match: {
                inDateAndTime: { // Changed to inDateAndTime since it's the start time now
                    $gte: startDate,
                    $lt: endDate
                }
            }
        },
        {
            $lookup: {
                from: "students",
                localField: "rollNo",
                foreignField: "rollNo",
                as: "student",
                pipeline: [
                    {
                        $project: {
                            name: 1,
                            department: 1,
                            hostel: 1,
                            contact: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: "$student"
        },
        {
            $addFields: {
                name: "$student.name",
                department: "$student.department",
                hostel: "$student.hostel",
                contact: "$student.contact"
            }
        },
        {
            $project: {
                student: 0
            }
        },
        {
            $sort: {
                inDateAndTime: -1
            }
        }
    ])
    if (!students) {
        throw new ApiError(400, "No students found")
    }

    return res.status(200).json(
        new ApiResponse(200, "", students)
    )
})

export { getStudents, getOutStudents, getEntriesByDate }