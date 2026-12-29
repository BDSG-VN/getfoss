/** Exact official logo use restricted to a direct link to the publisher homepage.
 * Scope: Linux Foundation Europe/Projects trademark policies; no alteration or endorsement.
 * No external image requests: display unchanged local approved publisher artwork only.
 */
const homes: Readonly<Record<string, string>> = Object.freeze({
  "/publisher-icons/servo-servo.svg": "https://servo.org/",
  "/publisher-icons/istio-istio.svg": "https://istio.io/",
  "/publisher-icons/envoyproxy-envoy.png": "https://www.envoyproxy.io/",
});
export function restrictedPublisherHome(icon?: string): string | undefined {
  return icon ? homes[icon] : undefined;
}
