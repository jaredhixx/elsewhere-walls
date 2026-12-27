"use client";
import {useEffect} from "react";
import {campaignFromSearch,readCampaign,rememberCampaign} from "@/lib/campaign";
export default function CampaignCapture(){
 useEffect(()=>{const value=campaignFromSearch(location.search);if(value)rememberCampaign(value);else readCampaign();},[]);
 return null;
}
