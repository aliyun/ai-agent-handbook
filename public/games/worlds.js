'use strict';
const worlds=[null,{
 name:['亚历山大沉港','Alexandria'],short:['沉港','Harbour'],phase:['观测','Observe'],kind:['深海疾潜','Subsea sprint'],
 intro:['一座失踪的城，仍在向沉没的灯塔发信。','A lost city is still sending signals to a sunken lighthouse.'],
 premise:['跟着 Loopie 穿过沉没的拱廊，钻进古战船的断口。沿着海沟急转，跟上海龟一家，借上升流冲向法洛斯灯塔。','Follow Loopie through a drowned arcade and the torn hull of an ancient galley. Bank through the trench and follow the sea turtles up the current to the Pharos.'],
 lesson:['WH-07 是一条模拟定位信号。按 J 打开观测记录，把信号中断的时刻和你的转向、速度、深度放在同一条时间线上回看。','WH-07 is a simulated position signal. Press J to see its loss and recovery alongside your depth, speed and steering.'],
 scenes:[['拱门上的沙子在往下掉。','Sand is falling from the arches.'],['快穿过去，船体在往下沉。','The hull is sinking. Slip underneath.'],['抬头看，海龟一家来了！','Look up! Here come the turtles.'],['灯塔重新收到了信号。','The Pharos has a fix.']],
 color:'#8ff0e9'
},{
 name:['昆仑雪脊','Kunlun Ridge'],short:['雪脊','Snow'],phase:['审计','Audit'],kind:['双板速降','Alpine skiing'],
 intro:['蓝旗通往金殿，新插的红旗却指向断崖。穿过旗门收集金印，查清谁改了路线。','Blue flags lead to the palace. Red flags point over the cliff. Collect seals to find out who changed the route.'],
 premise:['横风扫过雪脊，红旗指向了地图上没有的路。压低重心冲出雪檐，低头时你才看清，峡谷里有一道金纹正在上升。','The pennants lead off the map. Tuck low over the snow lip. Look down and a trace of gold is rising through the gorge.'],
 lesson:['红旗是一道新指令，金印记录着授权。滑到终点，看看你的操作轨迹，核对谁在什么时候改动了哪些路标。','The new flags are an instruction. The seals document its authority. Finish the run to trace your inputs and check who changed which markers and when.'],
 scenes:[['前面的雪檐在裂。压低重心！','The cornice is cracking. Tuck in!'],['稳住。脚下有东西在动……','Hold steady. Something’s moving below us…'],['那座山，伸手接住了我们。','The mountain reached out to catch us.'],['把红旗上的金印和掌心的纹章放在一起。','Compare the seals on the flags with the mark on the palm.']],
 third:['滑上掌心','Land on the palm'],color:'#d6edff'
},{
 name:['赤沙日轮','The Sun Engine'],short:['日轮','Desert'],phase:['评估','Evaluate'],kind:['悬轨矿车','Rail cart'],
 intro:['峡谷在崩塌。冲过断桥，穿过日轮，在沙暴封城前逃出去。','The canyon is coming down. Clear the broken bridge and outrun the sandstorm before the last gate falls.'],
 premise:['山壁开始落石，脚下的轨道一节节断开。等你冲出齿轮深井，金色城墙上方已经卷起一道沙墙。','Boulders rain down and the bridge breaks apart. Beyond the spinning gears, a wall of sand is rolling over the city.'],
 lesson:['提前 0.7 秒，能猜到你会拾到哪枚印记吗？对比只看位置和同时考虑转向速度的两种预测，用实际拾取结果检验。','Can we predict a pickup 0.7 seconds ahead? Compare position alone with a forecast that includes steering velocity, using your actual run as the test.'],
 scenes:[['左边的山崖在开裂。','The cliff on the left is cracking.'],['前面的轨道消失了。','The rails end here.'],['跟着光，穿过摆动的日晷。','Follow the light past the swinging sundial.'],['风向变了。','The wind has shifted.']],
 color:'#ffd483'
},{
 name:['逆流天河','The Rising River'],short:['天河','River'],phase:['实验','Experiment'],kind:['雨林漂流','Whitewater kayak'],
 intro:['石桥塌了。冲上倒流的瀑布，在云海追上那道遮天的巨影。','The bridge is falling. Race up a waterfall and follow a giant shadow into the clouds.'],
 premise:['倒下的巨榕封住了峡谷。压低身体，从树干下掠过，顺着水流直上云端。镜湖深处，最后一道石闸正在落下。','Duck beneath the falling banyan. Follow the current up into the sky. Beyond the clouds the last temple gate is sinking into the lake.'],
 lesson:['如果转向快 20%，同样的操作会拾到更多印记吗？复盘时每段都从原来的位置开始，只改变转向速度。','Would 20% faster steering collect more seals? Replay the same turns from each segment’s starting position and change only the steering speed.'],
 scenes:[['听，左岸的树根在断。','Listen. Roots are snapping on the left.'],['瀑布开始向上流了。','The falls are flowing upward.'],['看，巨鳐在给我们带路。','The giant ray is showing us the way.'],['看水下。它回来了。','Look down. It’s back.']],
 color:'#9ff3d3'
},{
 name:['云上鲸城','City of the Sky Whale'],short:['鲸城','Sky'],phase:['优化','Optimize'],kind:['山地骑行','Mountain biking'],
 intro:['最后一段跳台没有落点。云海里，一座城正缓缓靠近。','There’s no landing beyond the ramp. A city moves through the clouds.'],
 premise:['沿着草脊冲向云海。车轮离开木桥的一刻，四周突然安静下来。一座城正从云层里升起来。','Follow the grassy ridge into the clouds. As your wheels leave the wood, everything falls silent. A city rises from below.'],
 lesson:['错过一枚印记，下一枚会更容易吸附。复盘时对比原来的拾取范围，看看这次调整多拾到了几枚。','Miss a seal and the next one gets a little easier to collect. See how many extra seals this adjustment recovered compared with the original reach.'],
 scenes:[['山脊尽头，云海在翻涌。','Clouds churn at the end of the ridge.'],['风轮快扫到桥面了。','The blades are skimming the bridge.'],['和巨鲸并肩，跟着它去云上的城。','Glide beside the whale to the city above the clouds.'],['城门正在合拢，顺着灯光冲过去。','Follow the lights through the closing gates.']],
 color:'#ffcf86'
}]

