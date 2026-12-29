/** Exact official logo use restricted to a direct link to the publisher homepage.
 * Scope: Linux Foundation Europe/Projects trademark policies; no alteration or endorsement.
 * No external image requests: display unchanged local approved publisher artwork only.
 */
const homes: Readonly<Record<string, string>> = Object.freeze({
  "/publisher-icons/servo-servo.svg": "https://servo.org/",
  "/publisher-icons/istio-istio.svg": "https://istio.io/",
  "/publisher-icons/envoyproxy-envoy.png": "https://www.envoyproxy.io/",
  "/publisher-icons/gem-oq-engine.png": "https://www.globalquakemodel.org/product/openquake-engine?tab=oq-platform",
  "/publisher-icons/ladybirdbrowser-ladybird.webp": "https://ladybird.org/",
  "/publisher-icons/apache-zookeeper.svg": "https://zookeeper.apache.org/",
  "/publisher-icons/apache-shardingsphere.png": "https://shardingsphere.apache.org/",
  "/publisher-icons/apache-flink.png": "https://flink.apache.org/",
  "/publisher-icons/apache-rocketmq.png": "https://rocketmq.apache.org/",
  "/publisher-icons/apache-skywalking.svg": "https://skywalking.apache.org/",
  "/publisher-icons/apache-doris.svg": "https://doris.apache.org/",
  "/publisher-icons/apache-spark.svg": "https://spark.apache.org/",
  "/publisher-icons/apache-apisix.svg": "https://apisix.apache.org/",
  "/publisher-icons/apache-airflow.png": "https://airflow.apache.org/",
  "/publisher-icons/apache-incubator-seata.png": "https://seata.apache.org/",
  "/publisher-icons/apache-ofbiz-framework.png": "https://ofbiz.apache.org/",
  "/publisher-icons/etcd-io-etcd.svg": "https://etcd.io/",
  "/publisher-icons/keycloak-keycloak.svg": "https://www.keycloak.org/",
  "/publisher-icons/k3s-io-k3s.svg": "https://k3s.io/",
  "/publisher-icons/kubernetes-minikube.png": "https://minikube.sigs.k8s.io/",
  "/publisher-icons/jenkinsci-jenkins.png": "https://www.jenkins.io/",
  "/publisher-icons/jupyterlab-jupyterlab.png": "https://jupyterlab.readthedocs.io/en/stable/",
  "/publisher-icons/opentofu-opentofu.svg": "https://opentofu.org/",
  "/publisher-icons/valkey-io-valkey.svg": "https://valkey.io/",
  "/publisher-icons/milvus-io-milvus.svg": "https://milvus.io/",
  "/publisher-icons/vllm-project-vllm.svg": "https://vllm.ai/",
  "/publisher-icons/ray-project-ray.svg": "https://docs.ray.io/en/latest/",
  "/publisher-icons/apache-superset.svg": "https://superset.apache.org/",
  "/publisher-icons/goharbor-harbor.png": "https://goharbor.io/",
  "/publisher-icons/apache-hertzbeat.svg": "https://hertzbeat.apache.org/",
  "/publisher-icons/openhpc-ohpc.svg": "https://openhpc.community/",
  "/publisher-icons/hyprwm-hyprland.svg": "https://hypr.land/",
});
export function restrictedPublisherHome(icon?: string): string | undefined {
  return icon ? homes[icon] : undefined;
}
