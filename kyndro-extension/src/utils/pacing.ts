/// Random delay between min and max milliseconds to simulate human behavior
export function humanDelay(min: number, max: number): Promise<void> {
  const delay = randomBetween(min, max);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/// Random integer between min and max (inclusive)
export function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/// Check if current time is within allowed submission hours
export function isWithinActiveHours(
  startHour: number = 8,
  endHour: number = 22
): boolean {
  const now = new Date();
  const hour = now.getHours();
  return hour >= startHour && hour < endHour;
}

/// Get a human-like typing speed delay per character
export function typingDelay(): number {
  return randomBetween(30, 120);
}
