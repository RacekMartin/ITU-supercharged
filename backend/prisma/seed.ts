import { db } from "./db";

const START_USER_EMAIL = "example@email.com";
const START_USER_ID = "seed-start-user";
const START_USER_PASSWORD = "123";

function daysFromToday(days: number): Date {
  const date = new Date();
  date.setHours(9, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

async function seed(): Promise<void> {
  const email = await db.$transaction(async (transaction) => {
    const user = await transaction.user.upsert({
      where: { email: START_USER_EMAIL },
      create: {
        id: START_USER_ID,
        name: "Example User",
        email: START_USER_EMAIL,
        password: START_USER_PASSWORD,
      },
      update: {
        name: "Example User",
        password: START_USER_PASSWORD,
      },
    });

    const categories = [
      { id: "seed-category-study", name: "Study", colorHex: "#7C83FD" },
      { id: "seed-category-personal", name: "Personal", colorHex: "#F4A261" },
      { id: "seed-category-projects", name: "Projects", colorHex: "#2A9D8F" },
    ];

    for (const category of categories) {
      await transaction.category.upsert({
        where: { id: category.id },
        create: { ...category, userId: user.id },
        update: { ...category, userId: user.id },
      });
    }

    const tasks = [
      {
        id: "seed-task-review-notes",
        name: "Review lecture notes",
        description: "Go over the latest course notes.",
        isImportant: true,
        isCompleted: false,
        deadline: daysFromToday(0),
        userId: user.id,
        categoryId: "seed-category-study",
      },
      {
        id: "seed-task-plan-week",
        name: "Plan the week",
        description: "Write down the main priorities for the week.",
        isImportant: false,
        isCompleted: false,
        deadline: daysFromToday(1),
        userId: user.id,
        categoryId: "seed-category-personal",
      },
      {
        id: "seed-task-finish-project",
        name: "Work on project",
        description: "Make progress on the current project milestone.",
        isImportant: true,
        isCompleted: false,
        deadline: daysFromToday(5),
        userId: user.id,
        categoryId: "seed-category-projects",
      },
    ];

    for (const task of tasks) {
      await transaction.task.upsert({
        where: { id: task.id },
        create: task,
        update: task,
      });
    }

    const events = [
      {
        id: "seed-event-study-session",
        name: "Study session",
        description: "Time set aside for focused study.",
        dateStart: daysFromToday(1),
        dateEnd: new Date(daysFromToday(1).getTime() + 60 * 60 * 1000),
        colorHex: "#7C83FD",
        userId: user.id,
      },
      {
        id: "seed-event-project-check-in",
        name: "Project check-in",
        description: "Review project progress and next steps.",
        dateStart: daysFromToday(4),
        dateEnd: null,
        colorHex: "#2A9D8F",
        userId: user.id,
      },
    ];

    for (const event of events) {
      await transaction.event.upsert({
        where: { id: event.id },
        create: event,
        update: event,
      });
    }

    await transaction.notebook.upsert({
      where: { id: "seed-notebook-getting-started" },
      create: {
        id: "seed-notebook-getting-started",
        name: "Getting started",
        colorHex: "#7C83FD",
        userId: user.id,
      },
      update: {
        name: "Getting started",
        colorHex: "#7C83FD",
        userId: user.id,
      },
    });

    const notes = [
      {
        id: "seed-note-welcome",
        name: "Welcome",
        content: "Use this notebook to keep your notes organized.",
        notebookId: "seed-notebook-getting-started",
        parentId: null,
      },
      {
        id: "seed-note-study-plan",
        name: "Study plan",
        content: "Choose a topic, set a small goal, and take regular breaks.",
        notebookId: "seed-notebook-getting-started",
        parentId: "seed-note-welcome",
      },
      {
        id: "seed-note-ideas",
        name: "Ideas",
        content: "Capture useful ideas here as they come up.",
        notebookId: "seed-notebook-getting-started",
        parentId: "seed-note-welcome",
      },
    ];

    for (const note of notes) {
      await transaction.note.upsert({
        where: { id: note.id },
        create: note,
        update: note,
      });
    }

    return user.email;
  });

  console.log(`Seeded ${email} and starter data.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
