import React, { useRef, useState } from "react";
import { SafeAreaView, View, Text, TextInput, Pressable, FlatList, KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import * as Speech from "expo-speech";

const AI_BACKEND_URL = ""; // Add your own HTTPS backend URL here when one is deployed.

const AVATAR_HTML = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}canvas{display:block}</style></head><body>
<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
<script>
const scene=new THREE.Scene(); scene.background=null;
const camera=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,.1,100); camera.position.set(0,1.25,6.8);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.outputColorSpace=THREE.SRGBColorSpace; document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffd9ee,0x35203f,2.1));
const key=new THREE.DirectionalLight(0xffffff,2.4); key.position.set(-3,5,5); scene.add(key);
const rim=new THREE.PointLight(0xff4fa8,2.0,12); rim.position.set(3,2,1); scene.add(rim);
const group=new THREE.Group(); scene.add(group);
const mat=(c,rough=.72)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
const skin=mat(0xffd0bd), hair=mat(0x24152d), hairHi=mat(0x45213f), top=mat(0x29172f), pink=mat(0xff6ea9), white=mat(0xffffff), iris=mat(0x60334f);
function ball(x,y,z,sx,sy,sz,m){let o=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o}
function capsule(x,y,z,r,h,m){let o=new THREE.Mesh(new THREE.CapsuleGeometry(r,h,6,16),m);o.position.set(x,y,z);group.add(o);return o}
// shoulders, torso and neck
ball(0,-1.08,0,.78,.82,.42,top); ball(0,-.43,0,.20,.32,.2,skin);
ball(-.62,-.72,0,.25,.55,.25,top).rotation.z=-.25; ball(.62,-.72,0,.25,.55,.25,top).rotation.z=.25;
// neck and head
ball(0,.43,0,.72,.91,.61,skin);
// hair cap and long side locks
ball(0,.88,-.12,.78,.68,.66,hair);
ball(-.68,.18,-.08,.22,.95,.28,hair); ball(.68,.18,-.08,.22,.95,.28,hair);
ball(-.43,1.12,.36,.32,.49,.22,hairHi).rotation.z=-.28;
ball(.05,1.22,.39,.35,.48,.2,hair).rotation.z=.12;
ball(.42,1.1,.35,.30,.45,.2,hairHi).rotation.z=.3;
// eyes, brows, nose and mouth
for(let x of [-.28,.28]){ball(x,.48,.555,.105,.13,.055,white);ball(x,.47,.607,.057,.085,.025,iris);ball(x,.47,.63,.025,.045,.014,mat(0x170f1d));ball(x,.68,.58,.13,.025,.035,hair)}
ball(0,.29,.61,.045,.075,.045,skin);ball(0,.10,.59,.105,.025,.025,mat(0xa94f70));
ball(-.48,.18,.49,.12,.07,.025,pink);ball(.48,.18,.49,.12,.07,.025,pink);
// collar detail
ball(0,-.52,.39,.23,.12,.04,pink);
const blinkParts=[]; 
function blink(){document.querySelectorAll('canvas').length;}
// subtle floating particles
for(let i=0;i<18;i++){let p=new THREE.Mesh(new THREE.SphereGeometry(.018,8,8),new THREE.MeshBasicMaterial({color:0xff8bc4,transparent:true,opacity:.65}));p.position.set((Math.random()-.5)*4,(Math.random()-.1)*3,-.8-Math.random()*1.5);scene.add(p)}
let t=0; function animate(){requestAnimationFrame(animate);t+=.012;group.position.y=Math.sin(t*1.4)*.055;group.rotation.y=Math.sin(t*.55)*.12;group.rotation.x=Math.sin(t*.7)*.018;renderer.render(scene,camera)} animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
</script></body></html>`;

const starter = [
  { id: "welcome", role: "mika", text: "Hey! I'm Mika 💗 I'm happy you're here. What should we talk about?" }
];

export default function App() {
  const [messages, setMessages] = useState(starter);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const web = useRef(null);
  const list = useRef(null);

  async function sendMessage() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const userMsg = { id: String(Date.now()), role: "you", text };
    setMessages(old => [...old, userMsg]);
    setBusy(true);
    try {
      let reply;
      if (AI_BACKEND_URL) {
        const response = await fetch(AI_BACKEND_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history: messages.slice(-16).map(m => ({ role: m.role, content: m.text })) })
        });
        if (!response.ok) throw new Error("AI service returned " + response.status);
        const data = await response.json();
        reply = data.reply || data.message || "I’m here with you 💗";
      } else {
        reply = "I’m listening 💗 The chat screen is working, but my live AI brain still needs a secure backend connection. Tell me a little more while we set that up.";
      }
      setMessages(old => [...old, { id: String(Date.now()+1), role: "mika", text: reply }]);
    } catch (e) {
      setMessages(old => [...old, { id: String(Date.now()+2), role: "mika", text: "I couldn't reach my AI service just now. Please check the backend connection and try again." }]);
    } finally { setBusy(false); }
  }

  function speak(text) {
    Speech.stop();
    setSpeaking(true);
    Speech.speak(text, { language: "en-US", rate: 0.96, pitch: 1.08, onDone: () => setSpeaking(false), onStopped: () => setSpeaking(false), onError: () => setSpeaking(false) });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View><Text style={styles.brand}>MIKA <Text style={styles.brandAccent}>AI</Text></Text><Text style={styles.online}>● YOUR VIRTUAL COMPANION</Text></View>
        <View style={styles.livePill}><Text style={styles.liveText}>3D AVATAR</Text></View>
      </View>
      <View style={styles.avatarWrap}>
        <WebView ref={web} originWhitelist={["*"]} source={{ html: AVATAR_HTML }} style={styles.web} javaScriptEnabled domStorageEnabled />
        <View style={styles.nameTag}><Text style={styles.name}>Mika</Text><Text style={styles.mood}>♡ here with you</Text></View>
      </View>
      <View style={styles.chatPanel}>
        <View style={styles.chatHeading}><Text style={styles.chatTitle}>CHAT WITH MIKA</Text><Text style={styles.chatHint}>Say anything, I'm listening</Text></View>
        <FlatList ref={list} data={messages} keyExtractor={item => item.id} style={styles.messages} contentContainerStyle={{paddingBottom:12}} onContentSizeChange={() => list.current?.scrollToEnd({animated:true})} renderItem={({item}) => (
          <View style={[styles.bubble, item.role === "you" ? styles.userBubble : styles.mikaBubble]}>
            <Text style={styles.bubbleText}>{item.text}</Text>
            {item.role === "mika" && <Pressable onPress={() => speak(item.text)} style={styles.speak}><Text style={styles.speakText}>▶  {speaking ? "PLAY VOICE" : "LISTEN"}</Text></Pressable>}
          </View>
        )} />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.composer}>
            <TextInput value={input} onChangeText={setInput} placeholder="Message Mika..." placeholderTextColor="#9d879e" style={styles.input} multiline maxLength={1500} onSubmitEditing={sendMessage} />
            <Pressable onPress={sendMessage} disabled={busy || !input.trim()} style={[styles.send, (busy || !input.trim()) && {opacity:.5}]}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendText}>➤</Text>}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
 safe:{flex:1,backgroundColor:"#100914"}, header:{height:66,paddingHorizontal:20,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
 brand:{fontSize:23,fontWeight:"900",letterSpacing:3,color:"#fff"},brandAccent:{color:"#ff70b5"},online:{fontSize:9,color:"#d58bb5",letterSpacing:1.5,marginTop:2},
 livePill:{borderWidth:1,borderColor:"#9d4778",paddingHorizontal:11,paddingVertical:6,borderRadius:20},liveText:{color:"#ff9bce",fontSize:9,fontWeight:"800",letterSpacing:1},
 avatarWrap:{height:"43%",minHeight:240,marginHorizontal:12,borderRadius:24,overflow:"hidden",backgroundColor:"#211329",borderWidth:1,borderColor:"#43233e"},
 web:{flex:1,backgroundColor:"transparent"},nameTag:{position:"absolute",bottom:12,alignSelf:"center",alignItems:"center",backgroundColor:"rgba(16,9,20,.78)",paddingHorizontal:18,paddingVertical:7,borderRadius:18},
 name:{color:"#fff",fontSize:16,fontWeight:"800"},mood:{color:"#f69bc9",fontSize:10,marginTop:1},
 chatPanel:{flex:1,marginTop:12,paddingHorizontal:16},chatHeading:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:8},
 chatTitle:{fontSize:10,fontWeight:"900",letterSpacing:1.5,color:"#f4a1cc"},chatHint:{fontSize:10,color:"#9d879e"},
 messages:{flex:1},bubble:{maxWidth:"88%",padding:12,borderRadius:17,marginVertical:5},mikaBubble:{alignSelf:"flex-start",backgroundColor:"#2b1b30",borderBottomLeftRadius:4},userBubble:{alignSelf:"flex-end",backgroundColor:"#853d70",borderBottomRightRadius:4},
 bubbleText:{color:"#fff",fontSize:14,lineHeight:20},speak:{marginTop:7,alignSelf:"flex-start"},speakText:{color:"#ff9bce",fontSize:9,fontWeight:"800",letterSpacing:1},
 composer:{flexDirection:"row",alignItems:"center",backgroundColor:"#25172a",borderWidth:1,borderColor:"#51304c",borderRadius:24,paddingLeft:16,paddingRight:6,paddingVertical:5,marginBottom:8},
 input:{flex:1,color:"#fff",fontSize:14,maxHeight:90,paddingVertical:8},send:{width:40,height:40,borderRadius:20,backgroundColor:"#d94d99",alignItems:"center",justifyContent:"center"},sendText:{fontSize:20,color:"#fff",fontWeight:"800"}
});
