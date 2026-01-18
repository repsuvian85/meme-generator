import { i } from "@instantdb/react";

const schema = i.schema({
  entities: {
    $users: i.entity({
      email: i.string().unique().indexed(),
    }),
    memes: i.entity({
      imageUrl: i.string(),
      imagePath: i.string(),
      createdAt: i.number(),
      upvoteCount: i.number(),
      authorId: i.string(),
    }),
    upvotes: i.entity({
      memeId: i.string(),
      userId: i.string(),
      createdAt: i.number(),
    }),
  },
  links: {
    memeAuthor: {
      forward: {
        on: "memes",
        has: "one",
        label: "author",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "memes",
      },
    },
    upvoteMeme: {
      forward: {
        on: "upvotes",
        has: "one",
        label: "meme",
      },
      reverse: {
        on: "memes",
        has: "many",
        label: "upvotes",
      },
    },
    upvoteUser: {
      forward: {
        on: "upvotes",
        has: "one",
        label: "user",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "upvotes",
      },
    },
  },
});

export type AppSchema = typeof schema;
export default schema;
