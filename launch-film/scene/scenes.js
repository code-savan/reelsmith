/* The words for /launch-film/scene. Every result is written by hand; nothing here is generated for the visitor.
   Each key is also the word used in the page's address, e.g. /launch-film/scene#cancel
   line = the first line, spoken in /media/scene/say-<key>.mp3 · said = the second each word starts · film = which real clip plays under it */
window.SCENES = {
  films: {
    chair: { src: "/media/scene/chair.mp4", poster: "/media/scene/chair.webp", length: "26 seconds" },
    chicken: { src: "/media/scene/chicken.mp4", poster: "/media/scene/chicken.webp", length: "17 seconds" },
    skill: { src: "/media/scene/skill.mp4", poster: "/media/scene/skill.webp", length: "26 seconds" }
  },
  groups: {
    bookings: ["cancel", "double", "noshow"],
    selling: ["checkout", "missing", "soldout"],
    work: ["deadline", "file", "twice"],
    other: ["forget", "waste", "mistake"]
  },
  all: {
    cancel: {
      ask: "Someone cancels",
      open: "A hair salon. A phone lights up. “Sorry, can’t make it today.”",
      line: "So how do you sell a two o’clock haircut at two oh one?",
      said: [0, 0.33, 0.47, 0.53, 0.67, 0.87, 1.0, 1.1, 1.4, 1.9, 2.07, 2.2, 2.47],
      film: "chair",
      shots: [
        "Scissors cut the two o’clock square out of a paper diary.",
        "The square falls into a bin full of other appointments.",
        "Rewind. This time the cancellation opens a slot in your app, and someone takes it."
      ],
      trick: "Give the thing your customer loses a shape. Now you can show it disappearing."
    },
    double: {
      ask: "Two people book the same time",
      open: "A dentist’s chair with someone already in it, mouth open. A second person climbs in and lies down on top of them.",
      line: "So you’ve got two ten o’clocks and one dentist’s chair.",
      said: [0.08, 0.18, 0.32, 0.58, 0.78, 0.92, 1.52, 1.72, 1.92, 2.38],
      film: "chair",
      shots: [
        "The dentist checks the paper diary. Two names in one box, written over each other.",
        "Both patients hold up the same card. Same day, same time. Neither of them moves.",
        "Rewind. The second person opens your app, sees ten o’clock is taken, and books half past."
      ],
      trick: "Let the mistake happen to bodies, not to a screen. Two names in one box is a typo. Two people in one chair is a scene."
    },
    noshow: {
      ask: "Nobody shows up",
      open: "A restaurant on a Friday night. One long table, candles lit, eight empty chairs. A waiter stands there holding eight menus.",
      line: "So how does a table for eight turn into a table for none?",
      said: [0.07, 0.21, 0.34, 0.44, 0.54, 0.81, 1.01, 1.41, 1.61, 1.77, 1.87, 2.14, 2.34],
      film: "chair",
      shots: [
        "The candles burn down to stubs. The waiter hasn’t moved.",
        "Outside the window, people are being turned away. The sign on the door says full.",
        "Rewind to the day before. Your app asks if they’re still coming. They say no, and the people outside get the table."
      ],
      trick: "Show the number, don’t say it. Eight empty chairs hurt more than the words “eight no-shows”."
    },
    checkout: {
      ask: "A customer leaves at checkout",
      open: "A shoe shop. Someone puts a pair of red shoes on the counter, looks at the card machine, and walks out without them.",
      line: "So why do I need a password to buy these shoes?",
      said: [0.11, 0.19, 0.32, 0.45, 0.5, 0.59, 0.72, 1.22, 1.32, 1.45, 1.72],
      film: "chair",
      shots: [
        "Close on the card machine. It wants an address. Then a password. Then the password again.",
        "Shoes left on the counter pile up until you can’t see who’s behind it.",
        "Rewind. Same shoes, but they pay with one tap in your app and walk out wearing them."
      ],
      trick: "Move the online problem into a real shop. Things we put up with on a screen look mad in real life."
    },
    missing: {
      ask: "An order goes missing",
      open: "A front door in the rain. The step is soaking wet, except for one dry square exactly the size of a parcel.",
      line: "So the email says delivered, and the doorstep says no.",
      said: [0.11, 0.17, 0.27, 0.61, 0.81, 1.51, 1.61, 1.67, 2.24, 2.41],
      film: "chair",
      shots: [
        "The door opens. They look left, look right, then lift up the doormat.",
        "Back at the shop, a phone fills up with one question. Where’s my order?",
        "Rewind. The parcel leaves the shop again, and this time your app follows it all the way to the door."
      ],
      trick: "Don’t show the thing that’s missing. Show the gap it left behind."
    },
    soldout: {
      ask: "Something sells out",
      open: "A stockroom. One bare shelf with its price tag still swinging, and a phone that keeps buzzing with new orders.",
      line: "So the shelf’s empty, and you just sold three more.",
      said: [0.07, 0.17, 0.27, 0.61, 1.11, 1.21, 1.34, 1.47, 1.74, 2.01],
      film: "chair",
      shots: [
        "Order slips keep printing and curl up on the stockroom floor.",
        "Someone writes a sorry card. Then another. The stack gets taller than the till.",
        "Rewind. The last one leaves the shelf, and your app takes it off sale that same second."
      ],
      trick: "Put two things that can’t both be true in one shot. An empty shelf and a ringing till."
    },
    deadline: {
      ask: "A deadline slips",
      open: "An office wall. On the paper calendar, Friday is circled in red. Then the red circle starts to slide.",
      line: "So how did “due Friday” become “next Wednesday”?",
      said: [0.12, 0.2, 0.33, 0.53, 0.87, 1.33, 1.73, 2.07],
      film: "skill",
      shots: [
        "Someone pushes the circle back up to Friday. They let go, and it slides down again.",
        "A cake says “Launch day, Friday”. A knife scrapes off Friday and ices on Wednesday.",
        "Rewind to Monday. Your app points at the one job that’s stuck. It gets done, and the circle stays put."
      ],
      trick: "Make one thing move that should never move. People stay to see where it stops."
    },
    file: {
      ask: "A file disappears",
      open: "An office with a huge steel safe in the middle of it. Someone in a work shirt is turning the dial, trying to get in.",
      line: "So you saved it somewhere safe, and now it’s safe from you too.",
      said: [0.1, 0.18, 0.31, 0.54, 0.64, 0.97, 1.58, 1.71, 1.81, 2.01, 2.17, 2.38, 2.58],
      film: "skill",
      shots: [
        "The safe swings open. Inside is a smaller safe.",
        "The meeting room. Everyone’s staring at an empty screen, and one pen is tapping.",
        "Rewind. They type one word into your app, and the file’s open before the pen taps twice."
      ],
      trick: "Take something people already say and build it for real. “Somewhere safe” becomes a safe."
    },
    twice: {
      ask: "Someone does the same job twice",
      open: "A garden. Someone is painting a fence white. Right behind them, someone else is painting the same fence green.",
      line: "So who told them both to paint the fence?",
      said: [0.08, 0.21, 0.34, 0.58, 0.78, 0.94, 1.08, 1.21, 1.34],
      film: "skill",
      shots: [
        "They meet at the last plank, and both pull out the same note. “Paint the fence.”",
        "Behind them, the gate nobody was told to fix falls off its hinges.",
        "Rewind. One of them takes the fence in your app. The other one sees that, and fixes the gate."
      ],
      trick: "Swap the office job for one anyone can see. Two people in one spreadsheet looks like nothing. Two people on one fence looks mad."
    },
    forget: {
      ask: "They forget something",
      open: "A car pulls out of the drive and heads for the party. The birthday cake is still on the roof.",
      line: "So the cake’s on the roof. Who’s going to tell the driver?",
      said: [0.09, 0.17, 0.23, 0.53, 0.63, 0.77, 1.3, 1.5, 1.6, 1.7, 1.83, 2.1],
      film: "chicken",
      shots: [
        "Every corner the car takes, the cake slides a little closer to the edge.",
        "At the party, everyone’s singing around an empty plate.",
        "Rewind. They’re locking the front door, and your app asks one question. “Got the cake?”"
      ],
      trick: "Show the viewer something the person in the film can’t see. They’ll stay to watch it go wrong."
    },
    waste: {
      ask: "They waste time",
      open: "A desk. Someone sits down to do one small job, and the plant beside them starts to grow. It doesn’t stop.",
      line: "So this was a five-minute job. That was in March.",
      said: [0.1, 0.18, 0.32, 0.45, 0.58, 1.05, 1.65, 1.75, 1.85, 1.98],
      film: "chicken",
      shots: [
        "A cup of tea lands on the desk. Then another. The cups go all the way round.",
        "Leaves cover the window. They’re still on the same line.",
        "Rewind. The plant is small again. They do the job in your app and leave while the first tea’s still hot."
      ],
      trick: "Show time with something that grows. Nobody feels a clock on a wall."
    },
    mistake: {
      ask: "They make an expensive mistake",
      open: "A tiny café. A lorry backs up to the door and starts unloading pineapples. It keeps going.",
      line: "So you wanted ten pineapples. You got ten thousand.",
      said: [0.14, 0.2, 0.3, 0.63, 0.9, 1.73, 1.86, 2.03, 2.3],
      film: "chicken",
      shots: [
        "Pineapples on every chair, up the stairs, in the sink. A customer asks if you’re open.",
        "Close on the order form. One finger, one zero, held down much too long.",
        "Rewind. The same finger slips, but your app asks first. “Ten thousand pineapples?”"
      ],
      trick: "Make the mistake too big for the room it happens in. Then nobody needs it explained."
    }
  }
};
