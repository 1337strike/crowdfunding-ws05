import { expect } from "chai";
import hre from "hardhat";

describe("CrowdfundTracker", function () {
  let crowdfund: any;
  let owner: any;
  let addr1: any;
  let ethers: any;

  beforeEach(async function () {
    // Hardhat 3: ethers diakses lewat network connection
    const connection = await hre.network.connect();
    ethers = connection.ethers;

    [owner, addr1] = await ethers.getSigners();
    const CrowdfundTracker = await ethers.getContractFactory("CrowdfundTracker");
    crowdfund = await CrowdfundTracker.deploy(ethers.parseEther("1.0"));
  });

  it("Should set the correct owner and goal", async function () {
    expect(await crowdfund.owner()).to.equal(owner.address);
    expect(await crowdfund.goal()).to.equal(ethers.parseEther("1.0"));
  });

  it("Should accept contributions and update total raised", async function () {
    const contribution = ethers.parseEther("0.5");
    await crowdfund.connect(addr1).contribute({ value: contribution });

    expect(await crowdfund.totalRaised()).to.equal(contribution);
    expect(await crowdfund.contributions(addr1.address)).to.equal(contribution);
  });

  it("Should emit ContributionReceived event", async function () {
    const contribution = ethers.parseEther("0.5");
    await expect(crowdfund.connect(addr1).contribute({ value: contribution }))
      .to.emit(crowdfund, "ContributionReceived")
      .withArgs(addr1.address, contribution);
  });

  it("Should not allow non-owners to withdraw", async function () {
    const contribution = ethers.parseEther("1.5");
    await crowdfund.connect(addr1).contribute({ value: contribution });

    await expect(crowdfund.connect(addr1).withdraw())
      .to.be.revertedWith("Only the owner can withdraw");
  });

  it("Should revert withdrawal if goal is not met", async function () {
    const contribution = ethers.parseEther("0.5");
    await crowdfund.connect(addr1).contribute({ value: contribution });

    await expect(crowdfund.withdraw())
      .to.be.revertedWith("Goal has not been reached yet");
  });

  it("Should allow owner to withdraw if goal is met", async function () {
    const contribution = ethers.parseEther("1.0");
    await crowdfund.connect(addr1).contribute({ value: contribution });

    await expect(crowdfund.withdraw())
      .to.emit(crowdfund, "FundsWithdrawn")
      .withArgs(owner.address, contribution);
  });
});