import { ref, type Ref } from "vue";

/**
 * A ref whose value is kept in sync across every open tab of the same origin.
 *
 * TODO: implement with BroadcastChannel (see README). Right now it is a plain,
 * per-tab ref, so tabs do not talk to each other.
 */
export function useTabSync<T>(channelName: string, initial: T): Ref<T> {
  void channelName;
  return ref(initial) as Ref<T>;
}
