import { userRepository, type User } from "./userRepository";

export function getUser(id: string): User | undefined {
  return userRepository.findById(id);
}
