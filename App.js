import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  SafeAreaView,
} from "react-native";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");


const PLAYER_W = 42;
const PLAYER_H = 28;
const PLAYER_Y = SCREEN_H * 0.75; 


const WALL_HEIGHT = 22;
const GAP_MIN = 80;
const GAP_MAX = 150;


const SPAWN_INTERVAL = 1100; 
const TICK_MS = 16; 
const WALL_SPEED = 2.2; 
const PLAYER_SPEED = 3.2; 

export default function App() {
  const [playerX, setPlayerX] = useState((SCREEN_W - PLAYER_W) / 2);
  const directionRef = useRef(1); 
  const [walls, setWalls] = useState([]); 
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const wallId = useRef(1);


  useEffect(() => {
    const spawn = setInterval(() => {
      if (gameOver) return;
      const gapW = GAP_MIN + Math.random() * (GAP_MAX - GAP_MIN);
      const gapX = Math.random() * (SCREEN_W - gapW - 24) + 12; 
      const w = {
        id: wallId.current++,
        y: -WALL_HEIGHT - 10,
        gapX,
        gapW,
        passed: false, 
      };
      setWalls((prev) => [...prev, w]);
    }, SPAWN_INTERVAL);
    return () => clearInterval(spawn);
  }, [gameOver]);


  useEffect(() => {
    const id = setInterval(() => {
      if (gameOver) return;

   
      setPlayerX((px) => {
        let next = px + directionRef.current * PLAYER_SPEED;
        if (next < 6) {
          next = 6;
          directionRef.current = 1; 
        } else if (next > SCREEN_W - PLAYER_W - 6) {
          next = SCREEN_W - PLAYER_W - 6;
          directionRef.current = -1; 
        }
        return next;
      });

 
      setWalls((prevWalls) => {
        const next = prevWalls
          .map((w) => ({ ...w, y: w.y + WALL_SPEED }))
          .filter((w) => w.y < SCREEN_H + 80); 


        for (let w of next) {

          const playerTop = PLAYER_Y;
          const playerBottom = PLAYER_Y + PLAYER_H;
          const wallTop = w.y;
          const wallBottom = w.y + WALL_HEIGHT;

          const verticallyOverlapping = !(playerBottom < wallTop || playerTop > wallBottom);

          if (verticallyOverlapping && !w.passed) {
           
            const playerLeft = playerX;
            const playerRight = playerX + PLAYER_W;

            const gapLeft = w.gapX;
            const gapRight = w.gapX + w.gapW;


            if (playerLeft < gapLeft || playerRight > gapRight) {
         
              setGameOver(true);
              return next;
            } else {
  
              w.passed = true;
              setScore((s) => s + 1);
            }
          }
        }

        return next;
      });
    }, TICK_MS);

    return () => clearInterval(id);
  }, [gameOver, playerX]);

  function handleTap() {
    if (gameOver) {
      restart();
      return;
    }
    directionRef.current *= -1;
  }

  function restart() {
    setWalls([]);
    setScore(0);
    setGameOver(false);
    setPlayerX((SCREEN_W - PLAYER_W) / 2);
    directionRef.current = 1;
    wallId.current = 1;
  }

  return (
    <TouchableWithoutFeedback onPress={handleTap}>
      <SafeAreaView style={styles.container}>
        <View style={styles.hud}>
          <Text style={styles.hudText}>Avoid the Walls</Text>
          <Text style={styles.hudSmall}>Tap to flip • Stay inside the gaps</Text>
        </View>

        <View style={styles.playArea}>
    
          {walls.map((w) => (
            <View key={w.id} style={{ position: "absolute", left: 0, top: w.y, width: SCREEN_W }}>
          
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: w.gapX,
                  height: WALL_HEIGHT,
                  backgroundColor: "#ffffff",
                }}
              />
              
              <View
                style={{
                  position: "absolute",
                  left: w.gapX + w.gapW,
                  top: 0,
                  width: Math.max(0, SCREEN_W - (w.gapX + w.gapW)),
                  height: WALL_HEIGHT,
                  backgroundColor: "#ffffff",
                }}
              />

            </View>
          ))}

       
          <View
            style={[
              styles.player,
              {
                left: playerX,
                top: PLAYER_Y,
                transform: [{ translateY: 0 }],
                backgroundColor: gameOver ? "#ff6b6b" : "#7bed9f",
              },
            ]}
          />

         
          <View style={styles.topRight}>
            <Text style={styles.score}>{score}</Text>
          </View>


          {gameOver && (
            <View style={styles.overlay}>
              <Text style={styles.overText}>Game Over</Text>
              <Text style={styles.overSub}>Score: {score}</Text>
              <Text style={styles.tapText}>Tap to Restart</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Tap screen to flip direction</Text>
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071022",
  },
  hud: {
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  hudText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Courier",
  },
  hudSmall: {
    color: "#dfe6ea",
    fontSize: 12,
    marginTop: 4,
    fontFamily: "Courier",
  },
  playArea: {
    flex: 1,
    margin: 12,
    borderRadius: 8,
    overflow: "hidden",
  },
  player: {
    position: "absolute",
    width: PLAYER_W,
    height: PLAYER_H,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#111",
    elevation: 8,
    shadowColor: "#7bed9f",
    shadowOpacity: 0.9,
  },
  topRight: {
    position: "absolute",
    right: 18,
    top: 18,
  },
  score: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    fontFamily: "Courier",
  },
  overlay: {
    position: "absolute",
    left: 0,
    top: 0,
    width: SCREEN_W,
    height: SCREEN_H,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(7,16,34,0.6)",
  },
  overText: {
    color: "#ff6b6b",
    fontSize: 36,
    fontWeight: "900",
    fontFamily: "Courier",
  },
  overSub: {
    color: "#fff",
    marginTop: 12,
    fontSize: 18,
    fontFamily: "Courier",
  },
  tapText: {
    color: "#7bed9f",
    marginTop: 14,
    fontSize: 16,
    fontFamily: "Courier",
  },
  footer: {
    padding: 12,
    alignItems: "center",
  },
  footerText: {
    color: "#dfe6ea",
    fontFamily: "Courier",
  },
});


