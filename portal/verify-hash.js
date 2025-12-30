const bcrypt = require('bcryptjs')

const hash = '$2b$10$3XdGvAMoXd2MU8krPs1Zoe1hFbNil2Tg.q1DPJvzS.Y9gZ3do3crG'
const password = 'admin123'

bcrypt.compare(password, hash).then(match => {
    console.log('Match:', match)
})
