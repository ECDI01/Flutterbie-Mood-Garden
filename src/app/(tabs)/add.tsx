// Placeholder route for the + button (it opens a sheet instead of a page).
import { Redirect } from 'expo-router';
export default function Add() {
  return <Redirect href="/garden" />;
}
