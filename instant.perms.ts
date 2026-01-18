{
  "$files": {
    "allow": {
      "create": "auth.id != null",
      "view": "true"
    }
  },
  "rules": [
    {
      "allow": {
        "memes": "view"
      }
    },
    {
      "allow": {
        "memes": "create"
      },
      "if": "auth.id != null"
    },
    {
      "allow": {
        "memes": "update"
      },
      "if": "data.ref('memes.authorId') == auth.id"
    },
    {
      "allow": {
        "memes": "delete"
      },
      "if": "data.ref('memes.authorId') == auth.id"
    },
    {
      "allow": {
        "upvotes": "view"
      }
    },
    {
      "allow": {
        "upvotes": "create"
      },
      "if": "auth.id != null && data.ref('upvotes.userId') == auth.id"
    },
    {
      "allow": {
        "upvotes": "delete"
      },
      "if": "auth.id != null && data.ref('upvotes.userId') == auth.id"
    },
    {
      "allow": {
        "$users": "view"
      }
    }
  ]
}
