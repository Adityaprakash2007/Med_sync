# MedSync | OT Scheduler Walkthrough

I have built the **MedSync OT Scheduler**, a futuristic, dark-themed clinical application for hospital operation theater management.

## ✨ Core Features

### 📊 Operations Dashboard
- **Real-time Metrics**: Track total surgeries, OT utilization, conflicts resolved, and backtracking steps.
- **Dynamic OT Grid**: A color-coded timetable (8 AM – 8 PM) showing surgical allocations across multiple OT rooms.
- **Backtracking Visualizer**: A live-scrolling clinical log that reveals the algorithm's thought process as it assigns, conflicts, and backtracks through time slots.

### 🏥 Surgery Management
- **Input Panel**: Add surgeries with specific requirements:
  - Specialty (Cardio, Neuro, Ortho, General)
  - Duration (30–180 minutes)
  - Priority (Emergency vs. Elective)
- **Priority Queue**: Emergent cases are automatically prioritized in the scheduling sequence.

### ⚙️ Resource & Constraint Control
- **Resource Setup**: Inline editable OT rooms and medical staff with specialty matching.
- **Constraint Toggle**: Fine-tune the scheduling logic with switches for:
  - No double-booking
  - Specialty matching
  - 15-minute cleaning gaps
  - Emergency priority slots

## 🧠 Scheduling Algorithm
The app uses a **Recursive Backtracking Algorithm** to solve the constraint satisfaction problem:
1. **Sort**: Orders surgeries by priority and duration.
2. **Assign**: Iteratively attempts to place surgeries in rooms where all constraints (time, specialty, gaps) are met.
3. **Backtrack**: If a surgery cannot be placed, the system steps back to the previous successful assignment and tries an alternative, ensuring an optimal or feasible schedule is found.

## ✅ Verification Results

The system was tested with the following flow:
1. **Added Surgery**: "Appendectomy" (General, 60m, Elective).
2. **Navigated**: Switched seamlessly between Management and Dashboard views.
3. **Executed**: The scheduler correctly identified **OT-1** at **09:00** as the optimal slot and updated the grid immediately.

![Dashboard Screenshot](/Users/adityaprakash/.gemini/antigravity/brain/a102bda9-eeea-4c28-9adf-6bb2208f83ef/.system_generated/click_feedback/click_feedback_1777918671170.png)

> [!TIP]
> Use the **Speed Slider** in the visualizer to slow down the algorithm and see exactly how it resolves conflicts in real-time!
