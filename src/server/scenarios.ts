import type { Scenario} from "../strategy"

export const SCENARIOS : readonly Scenario[] = [{
    title:"Protecting a narrow lead",
    description: " you lead by one with ten minutes remaining." +
    "The opponent is pushing extra players forward.",

    choices: [{
        id:"compact",
        text: "Stay compact and counter into the space" + 
        "they leave.",
        rating:8,
        explanation: "A compact shape protects central areas" +
        "while retaining a counterattacking threat.",
    },
{id: "press",
    text:"Press high with of the team.",
    rating: 4,
    explanation: "The press may win possission, but committing" +
    "many players creates space behind the defence.",
}, {
    id: "all-out",
    text: "Send everyone forward to search" +
    "for another goal",
    rating:1,
    explanation:"This takes a large defensive risk" +
    "while already leading.",
}]
},
 {
    title: "Escaping a high press",
    description: "The opponent is pressing the centre of the pitch." +
    "Your fullback have aspace near the touchlines.",
    choices: [
        {
            id: "wide",
            text: "Move the ball wide and use" +
            "the available full-backs",
            rating: 8,
            explanation: "This uses the available space and moves" + 
            "the ball away from the strongest pressure.",
        },
        {
            id: "long",
            text: "Play a long ball towards the striker.",
            rating:5,
            explanation:"This bypasses the press but risks losing" +
            "possession if the striker cannot secure the ball."

        }, {
            id: "middle",
            text: "Dribble through the crowded central area.",
            rating:2,
            explanation: "This attacks the area where the opponent" +
            "has concentrated its pressure",
        }, 
    ]
 }, {
    title:"Searching for an equaliser",
    description: "You trail by one late in the match." +
    "The opponent is defending deeep and protecting the centre.",
    choices: [
        {
            id: "overload",
            text: "Create a wide overload while keeping" +
            "defensive cover.",
            rating:8,
            explanation: "an Overload can create a passing option around" + 
            "the block whiel retaining protection against counters.",
        
        }, {
            id: "cross",
            text:"Deliver repeated crosses from deep positions.",
            rating: 5,
            explanation: "Crosses create opportunites, but predictable" +
            "deliveries can be easier for a settled defense to handle.",

        }, {
            id: "wait",
            text: "keep circulating the ball without" + 
            "increasing the risk",
            rating:2,
            explanation : "Possession alone is unlikely to create" +
            "the chance needed when time is running out.",
        }
    ]
 }]