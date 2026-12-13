import dns from "node:dns/promises";
import ipaddr from "ipaddr.js";

const validateMonitorUrl = async (url: string): Promise<boolean> => {
  try {
    const parsedUrl = new URL(url);

    // Allow only HTTP and HTTPS
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return false;
    }

    // Reject URLs containing credentials
    if (parsedUrl.username || parsedUrl.password) {
      return false;
    }

    const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, "");

    // Block localhost
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local")
    ) {
      return false;
    }

    // Resolve the hostname into IP addresses
    const addresses = await dns.lookup(hostname, {
      all: true,
      verbatim: true
    });

    if (addresses.length === 0) {
      return false;
    }

    // Reject private and reserved IP addresses
    for (const address of addresses) {
      const parsedIp = ipaddr.process(address.address);

      if (parsedIp.range() !== "unicast") {
        return false;
      }
    }

    return true;

  } catch {
    return false;
  }
};

export default validateMonitorUrl;