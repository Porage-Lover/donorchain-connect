const DonorChain = artifacts.require("DonorChain");
const fs = require("fs");
const path = require("path");

module.exports = function (deployer) {
  deployer.deploy(DonorChain).then(() => {
    // Write contract address to file
    fs.writeFileSync(
      path.resolve(__dirname, "../contract-address.json"),
      JSON.stringify({ address: DonorChain.address })
    );
  });
};
