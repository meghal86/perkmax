import React, {useMemo, useState} from 'react';
import {SafeAreaView, ScrollView, View, Text, Pressable, StyleSheet, StatusBar, useColorScheme} from 'react-native';
import {recommend, type Channel} from './engine';
import {demoCards, demoRules} from './demo';
const categories = [{id:'dining', label:'Dining'}, {id:'shopping',label:'Shopping'}, {id:'groceries',label:'Groceries'}, {id:'travel',label:'Travel'}] as const;
export default function App() {
  const [wallet,setWallet] = useState<string[]>(demoCards.map(c=>c.id));
  const [category,setCategory] = useState<string>('dining');
  const [channel,setChannel] = useState<Channel>('in_store');
  const [expanded,setExpanded] = useState(false);
  const result = useMemo(()=>recommend({cardIds:wallet,merchantId:'demo-confirmed',category,channel,date:'2026-12-30',merchantConfidence:100,rulesetVersion:'demo-1',demo:true},demoRules),[wallet,category,channel]);
  const winner = result.status==='recommended' ? demoCards.find(c=>c.id===result.cardId) : undefined;
  const dark = useColorScheme()==='dark';
  const palette = dark ? {background:'#101913',surface:'#1A2820',ink:'#F4F1E8',muted:'#A9B7AD',line:'#33493D',chip:'#26362D'} : {background:'#F5F4EC',surface:'#FFFFFF',ink:'#17291F',muted:'#63746A',line:'#DADFD6',chip:'#E8ECE4'};
  const label = (s:string) => <Text style={[styles.label,{color:palette.muted}]}>{s}</Text>;
  return <SafeAreaView style={[styles.safe,{backgroundColor:palette.background}]}>
    <StatusBar barStyle={dark?'light-content':'dark-content'}/>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.header}><Text style={[styles.brand,{color:palette.ink}]}>perkmax.</Text><View style={[styles.pill,{backgroundColor:palette.chip}]}><Text style={[styles.small,{color:palette.ink}]}>PREVIEW</Text></View></View>
      <Text style={[styles.title,{color:palette.ink}]}>Which card{('\n')}should I use?</Text>
      <Text style={[styles.body,{color:palette.muted}]}>Choose a scenario and see how the local decision engine works.</Text>
      <View style={[styles.warning,{borderColor:palette.line,backgroundColor:palette.surface}]}><Text style={[styles.small,{color:palette.ink}]}>Illustrative only · fictional cards and rates. No account linking or location access.</Text></View>
      {label('PURCHASE CATEGORY')}
      <View style={styles.chips}>{categories.map(c=><Pressable key={c.id} accessibilityRole="button" accessibilityState={{selected:category===c.id}} onPress={()=>{setCategory(c.id);setExpanded(false)}} style={[styles.chip,{backgroundColor:category===c.id?'#244C37':palette.chip}]}><Text style={[styles.chipText,{color:category===c.id?'#FFFFFF':palette.ink}]}>{c.label}</Text></Pressable>)}</View>
      {label('HOW ARE YOU PAYING?')}
      <View style={styles.chips}>{([{id:'in_store',label:'In store'},{id:'online',label:'Online'},{id:'unknown',label:'Not sure'}] as const).map(c=><Pressable key={c.id} accessibilityRole="button" accessibilityState={{selected:channel===c.id}} onPress={()=>{setChannel(c.id);setExpanded(false)}} style={[styles.chip,{backgroundColor:channel===c.id?'#244C37':palette.chip}]}><Text style={[styles.chipText,{color:channel===c.id?'#FFFFFF':palette.ink}]}>{c.label}</Text></Pressable>)}</View>
      {label('YOUR RECOMMENDATION')}
      <View style={[styles.result,{backgroundColor:result.status==='recommended'?'#183B2B':palette.surface,borderColor:palette.line}]}>
        {result.status==='recommended' && winner ? <>
          <Text style={styles.resultOverline}>ILLUSTRATIVE BEST CARD</Text>
          <View style={styles.resultTop}><View style={{flex:1}}><Text style={styles.cardName}>{winner.name}</Text><Text style={styles.resultDetail}>{winner.tagline}</Text></View><Text style={styles.rate}>{(result.valueBps/100).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')}%</Text></View>
          <Text style={styles.resultDetail}>Modeled reward value · {result.label} confidence</Text>
          <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(!expanded)} style={styles.explain}><Text style={styles.explainText}>{expanded?'Hide reasoning':'Why this card?'}</Text><Text style={styles.explainText}>{expanded?'−':'+'}</Text></Pressable>
          {expanded&&<Text style={[styles.resultDetail,{marginTop:8}]}>{result.reason} This is a simulated comparison, not an issuer-backed recommendation.</Text>}
        </>:<><Text style={[styles.cardName,{color:palette.ink,fontSize:26}]}>{result.status==='confirmation_required'?'Confirm one detail':'No reliable answer'}</Text><Text style={[styles.body,{color:palette.muted,marginTop:8}]}>{result.status==='recommended'?'Card not found.':result.reason}</Text></>}
      </View>
      <View style={styles.walletHeader}>{label('DEMO WALLET')}<Text style={[styles.small,{color:palette.muted}]}>{wallet.length} selected</Text></View>
      {demoCards.map(c=>{const selected=wallet.includes(c.id);return <Pressable key={c.id} accessibilityRole="checkbox" accessibilityState={{checked:selected}} onPress={()=>setWallet(v=>v.includes(c.id)?v.filter(id=>id!==c.id):[...v,c.id])} style={[styles.walletRow,{backgroundColor:palette.surface,borderColor:palette.line}]}>
        <View style={[styles.miniCard,{backgroundColor:c.color}]}><View style={styles.miniLine}/><Text style={styles.miniText}>PM</Text></View>
        <View style={{flex:1}}><Text style={[styles.walletName,{color:palette.ink}]}>{c.name}</Text><Text style={[styles.small,{color:palette.muted}]}>{c.tagline}</Text></View>
        <View style={[styles.check,{borderColor:palette.line,backgroundColor:selected?'#244C37':palette.background}]}><Text style={{color:'white',fontWeight:'700'}}>{selected?'✓':''}</Text></View>
      </Pressable>})}
      <Text style={[styles.small,{color:palette.muted,marginTop:16,lineHeight:20}]}>Designed to work without bank credentials. Autopilot, verified issuer data and purchase planning are not enabled in this preview.</Text>
    </ScrollView>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
 safe:{flex:1},page:{padding:24,paddingBottom:48,gap:12},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:14},brand:{fontSize:30,fontWeight:'800',letterSpacing:-2},pill:{paddingVertical:7,paddingHorizontal:12,borderRadius:20},small:{fontSize:12,fontWeight:'500'},title:{fontSize:40,fontWeight:'700',lineHeight:47,letterSpacing:-2},body:{fontSize:16,lineHeight:24},warning:{borderWidth:1,borderRadius:12,padding:13,marginBottom:10},label:{fontSize:12,fontWeight:'700',letterSpacing:1.3,marginTop:8},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},chip:{paddingHorizontal:16,paddingVertical:12,borderRadius:22,minHeight:44,justifyContent:'center'},chipText:{fontSize:15,fontWeight:'600'},result:{borderRadius:24,padding:23,borderWidth:1,marginBottom:8},resultOverline:{fontSize:11,color:'#C9D9B9',letterSpacing:1.6,fontWeight:'700',marginBottom:14},resultTop:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:12},cardName:{fontSize:32,fontWeight:'700',color:'#F4F1E8',letterSpacing:-1},rate:{fontSize:40,color:'#E5CF91',fontWeight:'700',letterSpacing:-1.8},resultDetail:{fontSize:14,color:'#E0EADC',lineHeight:21},explain:{borderTopWidth:1,borderTopColor:'#54735C',marginTop:20,paddingTop:14,flexDirection:'row',justifyContent:'space-between',minHeight:44},explainText:{color:'#F4F1E8',fontWeight:'600',fontSize:14},walletHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},walletRow:{flexDirection:'row',alignItems:'center',gap:13,padding:12,borderWidth:1,borderRadius:15},miniCard:{width:58,height:38,borderRadius:6,padding:7,justifyContent:'space-between'},miniLine:{height:3,width:12,borderRadius:2,backgroundColor:'#E5CF91'},miniText:{fontSize:9,color:'#FFFFFF',fontWeight:'700',textAlign:'right'},walletName:{fontSize:17,fontWeight:'700',marginBottom:3},check:{width:26,height:26,borderWidth:1,borderRadius:13,alignItems:'center',justifyContent:'center'}
});
