import { Redirect } from "expo-router";
import React from "react";

const Index = () => {
  // Ye component foran user ko /Signin route par bhej dega
  return <Redirect href="/Signin" />;
};

export default Index;
