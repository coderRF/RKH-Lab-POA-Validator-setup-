const Web3 = require('web3');
const fs = require('fs');
const path = require('path');

// RPC URL
const web3 = new Web3('http://localhost:8545');

async function deployContracts() {
    const accounts = await web3.eth.getAccounts();
    console.log('Deploying from account:', accounts[0]);
    
    // RKH Coin ডেপ্লয়
    const coinArtifact = JSON.parse(
        fs.readFileSync(path.join(__dirname, 'build/contracts/RKHCoin.json'))
    );
    const coinContract = new web3.eth.Contract(coinArtifact.abi);
    
    const coinDeploy = coinContract.deploy({
        data: coinArtifact.bytecode,
        arguments: [1000000] // Initial supply
    });
    
    const coinInstance = await coinDeploy.send({
        from: accounts[0],
        gas: 1500000,
        gasPrice: '10000000000'
    });
    
    console.log('RKH Coin deployed at:', coinInstance.options.address);
    
    // RKH Token ডেপ্লয়
    const tokenArtifact = JSON.parse(
        fs.readFileSync(path.join(__dirname, 'build/contracts/RKHToken.json'))
    );
    const tokenContract = new web3.eth.Contract(tokenArtifact.abi);
    
    const tokenDeploy = tokenContract.deploy({
        data: tokenArtifact.bytecode
    });
    
    const tokenInstance = await tokenDeploy.send({
        from: accounts[0],
        gas: 1500000,
        gasPrice: '10000000000'
    });
    
    console.log('RKHT Token deployed at:', tokenInstance.options.address);
    
    // Contract addresses সেভ করুন
    const addresses = {
        rkhCoin: coinInstance.options.address,
        rkhToken: tokenInstance.options.address,
        networkId: 2024,
        rpcUrl: 'http://localhost:8545',
        chainId: 2024
    };
    
    fs.writeFileSync(
        path.join(__dirname, 'contract-addresses.json'),
        JSON.stringify(addresses, null, 2)
    );
    
    console.log('Deployment completed!');
}

deployContracts().catch(console.error);