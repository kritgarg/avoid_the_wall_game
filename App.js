// // App.js
// import React, { useEffect, useRef, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   Dimensions,
//   TouchableWithoutFeedback,
//   SafeAreaView,
// } from "react-native";

// const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// // Player
// const PLAYER_W = 42;
// const PLAYER_H = 28;
// const PLAYER_Y = SCREEN_H * 0.75; 


// const WALL_HEIGHT = 22;
// const GAP_MIN = 80;
// const GAP_MAX = 150;


// const SPAWN_INTERVAL = 1100; 
// const TICK_MS = 16; 
// const WALL_SPEED = 2.2; 
// const PLAYER_SPEED = 3.2; 

// export default function App() {
//   const [playerX, setPlayerX] = useState((SCREEN_W - PLAYER_W) / 2);
//   const directionRef = useRef(1); // 1 => moving right, -1 => moving left
//   const [walls, setWalls] = useState([]); // { id, y, gapX, gapW }
//   const [score, setScore] = useState(0);
//   const [gameOver, setGameOver] = useState(false);
//   const wallId = useRef(1);

//   // Spawn walls at top with random gap
//   useEffect(() => {
//     const spawn = setInterval(() => {
//       if (gameOver) return;
//       const gapW = GAP_MIN + Math.random() * (GAP_MAX - GAP_MIN);
//       const gapX = Math.random() * (SCREEN_W - gapW - 24) + 12; // keep gap inside margins
//       const w = {
//         id: wallId.current++,
//         y: -WALL_HEIGHT - 10,
//         gapX,
//         gapW,
//         passed: false, // whether player has passed this wall (for scoring)
//       };
//       setWalls((prev) => [...prev, w]);
//     }, SPAWN_INTERVAL);
//     return () => clearInterval(spawn);
//   }, [gameOver]);

//   // Main loop: update player position and wall positions, check collisions
//   useEffect(() => {
//     const id = setInterval(() => {
//       if (gameOver) return;

//       // Move player horizontally
//       setPlayerX((px) => {
//         let next = px + directionRef.current * PLAYER_SPEED;
//         if (next < 6) {
//           next = 6;
//           directionRef.current = 1; // bounce to right
//         } else if (next > SCREEN_W - PLAYER_W - 6) {
//           next = SCREEN_W - PLAYER_W - 6;
//           directionRef.current = -1; // bounce to left
//         }
//         return next;
//       });

//       // Move walls down
//       setWalls((prevWalls) => {
//         const next = prevWalls
//           .map((w) => ({ ...w, y: w.y + WALL_SPEED }))
//           .filter((w) => w.y < SCREEN_H + 80); // remove old walls

//         // Check collisions & scoring
//         for (let w of next) {
//           // if wall is near player's y and not yet counted
//           const playerTop = PLAYER_Y;
//           const playerBottom = PLAYER_Y + PLAYER_H;
//           const wallTop = w.y;
//           const wallBottom = w.y + WALL_HEIGHT;

//           // check overlap in vertical axis: whether wall covers player's vertical position
//           const verticallyOverlapping = !(playerBottom < wallTop || playerTop > wallBottom);

//           if (verticallyOverlapping && !w.passed) {
//             // Now check horizontal: is player's box inside the gap?
//             const playerLeft = playerX;
//             const playerRight = playerX + PLAYER_W;

//             const gapLeft = w.gapX;
//             const gapRight = w.gapX + w.gapW;

//             // If any part of player intersects wall area outside the gap -> collision
//             if (playerLeft < gapLeft || playerRight > gapRight) {
//               // collision -> game over
//               setGameOver(true);
//               return next;
//             } else {
//               // safe for this wall — mark passed and increment score once
//               w.passed = true;
//               setScore((s) => s + 1);
//             }
//           }
//         }

//         return next;
//       });
//     }, TICK_MS);

//     return () => clearInterval(id);
//   }, [gameOver, playerX]);

//   // Tap to flip horizontal direction
//   function handleTap() {
//     if (gameOver) {
//       restart();
//       return;
//     }
//     directionRef.current *= -1;
//   }

//   function restart() {
//     setWalls([]);
//     setScore(0);
//     setGameOver(false);
//     setPlayerX((SCREEN_W - PLAYER_W) / 2);
//     directionRef.current = 1;
//     wallId.current = 1;
//   }

//   return (
//     <TouchableWithoutFeedback onPress={handleTap}>
//       <SafeAreaView style={styles.container}>
//         <View style={styles.hud}>
//           <Text style={styles.hudText}>Avoid the Walls</Text>
//           <Text style={styles.hudSmall}>Tap to flip • Stay inside the gaps</Text>
//         </View>

//         <View style={styles.playArea}>
//           {/* Walls (each wall drawn as two rectangles: left wall + right wall) */}
//           {walls.map((w) => (
//             <View key={w.id} style={{ position: "absolute", left: 0, top: w.y, width: SCREEN_W }}>
//               {/* left wall */}
//               <View
//                 style={{
//                   position: "absolute",
//                   left: 0,
//                   top: 0,
//                   width: w.gapX,
//                   height: WALL_HEIGHT,
//                   backgroundColor: "#ffffff",
//                 }}
//               />
//               {/* right wall */}
//               <View
//                 style={{
//                   position: "absolute",
//                   left: w.gapX + w.gapW,
//                   top: 0,
//                   width: Math.max(0, SCREEN_W - (w.gapX + w.gapW)),
//                   height: WALL_HEIGHT,
//                   backgroundColor: "#ffffff",
//                 }}
//               />
//               {/* optional gap indicator (transparent) */}
//             </View>
//           ))}

//           {/* Player box */}
//           <View
//             style={[
//               styles.player,
//               {
//                 left: playerX,
//                 top: PLAYER_Y,
//                 transform: [{ translateY: 0 }],
//                 backgroundColor: gameOver ? "#ff6b6b" : "#7bed9f",
//               },
//             ]}
//           />

//           {/* HUD: score */}
//           <View style={styles.topRight}>
//             <Text style={styles.score}>{score}</Text>
//           </View>

//           {/* Game Over overlay */}
//           {gameOver && (
//             <View style={styles.overlay}>
//               <Text style={styles.overText}>Game Over</Text>
//               <Text style={styles.overSub}>Score: {score}</Text>
//               <Text style={styles.tapText}>Tap to Restart</Text>
//             </View>
//           )}
//         </View>

//         <View style={styles.footer}>
//           <Text style={styles.footerText}>Tap screen to flip direction</Text>
//         </View>
//       </SafeAreaView>
//     </TouchableWithoutFeedback>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#071022",
//   },
//   hud: {
//     paddingTop: 14,
//     paddingHorizontal: 16,
//   },
//   hudText: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "700",
//     fontFamily: "Courier",
//   },
//   hudSmall: {
//     color: "#dfe6ea",
//     fontSize: 12,
//     marginTop: 4,
//     fontFamily: "Courier",
//   },
//   playArea: {
//     flex: 1,
//     margin: 12,
//     borderRadius: 8,
//     overflow: "hidden",
//   },
//   player: {
//     position: "absolute",
//     width: PLAYER_W,
//     height: PLAYER_H,
//     borderRadius: 6,
//     borderWidth: 2,
//     borderColor: "#111",
//     elevation: 8,
//     shadowColor: "#7bed9f",
//     shadowOpacity: 0.9,
//   },
//   topRight: {
//     position: "absolute",
//     right: 18,
//     top: 18,
//   },
//   score: {
//     color: "#fff",
//     fontSize: 20,
//     fontWeight: "900",
//     fontFamily: "Courier",
//   },
//   overlay: {
//     position: "absolute",
//     left: 0,
//     top: 0,
//     width: SCREEN_W,
//     height: SCREEN_H,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "rgba(7,16,34,0.6)",
//   },
//   overText: {
//     color: "#ff6b6b",
//     fontSize: 36,
//     fontWeight: "900",
//     fontFamily: "Courier",
//   },
//   overSub: {
//     color: "#fff",
//     marginTop: 12,
//     fontSize: 18,
//     fontFamily: "Courier",
//   },
//   tapText: {
//     color: "#7bed9f",
//     marginTop: 14,
//     fontSize: 16,
//     fontFamily: "Courier",
//   },
//   footer: {
//     padding: 12,
//     alignItems: "center",
//   },
//   footerText: {
//     color: "#dfe6ea",
//     fontFamily: "Courier",
//   },
// });



// App.js
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  SafeAreaView,
} from "react-native";

const { width: W, height: H } = Dimensions.get("window");

const BALL_R = 16;
const BALL_SPEED = 4;
const WALL_THICKNESS = 14;

// Colors to cycle
const COLORS = ["#ff6b6b", "#4cc9f0", "#7bed9f"];

export default function App() {
  const ballRef = useRef({
    x: W / 2,
    y: H / 2,
    vx: BALL_SPEED,
    vy: BALL_SPEED,
  });

  const [ballColorIndex, setBallColorIndex] = useState(0);
  const [wallColorIndex, setWallColorIndex] = useState(1);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  // ball movement
  useEffect(() => {
    const interval = setInterval(() => {
      if (gameOver) return;

      const b = ballRef.current;
      b.x += b.vx;
      b.y += b.vy;

      // Check collision with walls
      if (b.x - BALL_R < WALL_THICKNESS) {
        if (ballColorIndex !== wallColorIndex) setGameOver(true);
        b.vx *= -1;
      }
      if (b.x + BALL_R > W - WALL_THICKNESS) {
        if (ballColorIndex !== wallColorIndex) setGameOver(true);
        b.vx *= -1;
      }
      if (b.y - BALL_R < WALL_THICKNESS) {
        if (ballColorIndex !== wallColorIndex) setGameOver(true);
        b.vy *= -1;
      }
      if (b.y + BALL_R > H - WALL_THICKNESS) {
        if (ballColorIndex !== wallColorIndex) setGameOver(true);
        b.vy *= -1;
      }

      // Increase score every tick
      setScore((s) => s + 1);
    }, 16);

    return () => clearInterval(interval);
  }, [ballColorIndex, wallColorIndex, gameOver]);

  // change wall color every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      if (!gameOver) {
        setWallColorIndex((c) => (c + 1) % COLORS.length);
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [gameOver]);

  const handleTap = () => {
    if (gameOver) {
      restart();
      return;
    }
    // cycle ball colors
    setBallColorIndex((c) => (c + 1) % COLORS.length);
  };

  const restart = () => {
    ballRef.current = {
      x: W / 2,
      y: H / 2,
      vx: BALL_SPEED,
      vy: BALL_SPEED,
    };
    setScore(0);
    setBallColorIndex(0);
    setWallColorIndex(1);
    setGameOver(false);
  };

  const b = ballRef.current;

  return (
    <TouchableWithoutFeedback onPress={handleTap}>
      <SafeAreaView style={styles.container}>
        {/* Score HUD */}
        <Text style={styles.score}>Score: {score}</Text>

        {/* Walls */}
        <View
          style={[
            styles.wall,
            { left: 0, top: 0, width: W, height: WALL_THICKNESS, backgroundColor: COLORS[wallColorIndex] },
          ]}
        />
        <View
          style={[
            styles.wall,
            { left: 0, top: H - WALL_THICKNESS, width: W, height: WALL_THICKNESS, backgroundColor: COLORS[wallColorIndex] },
          ]}
        />
        <View
          style={[
            styles.wall,
            { left: 0, top: 0, width: WALL_THICKNESS, height: H, backgroundColor: COLORS[wallColorIndex] },
          ]}
        />
        <View
          style={[
            styles.wall,
            { left: W - WALL_THICKNESS, top: 0, width: WALL_THICKNESS, height: H, backgroundColor: COLORS[wallColorIndex] },
          ]}
        />

        {/* Ball */}
        <View
          style={[
            styles.ball,
            {
              left: b.x - BALL_R,
              top: b.y - BALL_R,
              backgroundColor: COLORS[ballColorIndex],
            },
          ]}
        />

        {/* Instructions */}
        <Text style={styles.instruction}>Tap to change ball color</Text>

        {/* Game Over */}
        {gameOver && (
          <View style={styles.overlay}>
            <Text style={styles.gameOver}>Game Over</Text>
            <Text style={styles.finalScore}>Score: {score}</Text>
            <Text style={styles.restart}>Tap to Restart</Text>
          </View>
        )}
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b1220",
  },
  ball: {
    position: "absolute",
    width: BALL_R * 2,
    height: BALL_R * 2,
    borderRadius: BALL_R,
  },
  wall: {
    position: "absolute",
  },
  score: {
    position: "absolute",
    top: 20,
    left: 20,
    color: "#fff",
    fontSize: 18,
    fontFamily: "Courier",
    fontWeight: "700",
  },
  instruction: {
    position: "absolute",
    bottom: 30,
    width: "100%",
    textAlign: "center",
    color: "#dfe6ea",
    fontFamily: "Courier",
    fontSize: 13,
  },
  overlay: {
    position: "absolute",
    left: 0,
    top: 0,
    width: W,
    height: H,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(8,8,12,0.5)",
  },
  gameOver: {
    color: "#ff6b6b",
    fontSize: 32,
    fontFamily: "Courier",
    fontWeight: "900",
  },
  finalScore: {
    color: "#fff",
    marginTop: 10,
    fontSize: 18,
    fontFamily: "Courier",
  },
  restart: {
    marginTop: 20,
    color: "#7bed9f",
    fontSize: 16,
    fontFamily: "Courier",
  },
});