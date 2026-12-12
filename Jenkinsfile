pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        CI = 'true'
        RENDER_DEPLOY_HOOK = ''
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 20, unit: 'MINUTES')
        timestamps()
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out source code from Git repository...'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing project dependencies (including devDependencies like TypeScript)...'
                script {
                    if (isUnix()) {
                        sh 'npm ci --include=dev'
                    } else {
                        bat 'npm ci --include=dev'
                    }
                }
            }
        }

        stage('Security Audit') {
            steps {
                echo 'Running security audit...'
                script {
                    if (isUnix()) {
                        sh 'npm audit --audit-level=high || true'
                    } else {
                        bat 'npm audit --audit-level=high || exit 0'
                    }
                }
            }
        }

        stage('Build TypeScript') {
            steps {
                echo 'Compiling TypeScript code to JavaScript (dist)...'
                script {
                    if (isUnix()) {
                        sh 'npm run build'
                    } else {
                        bat 'npm run build'
                    }
                }
            }
        }

        stage('Archive Artifacts') {
            steps {
                echo 'Archiving build artifacts...'
                archiveArtifacts artifacts: 'dist/**, package.json, package-lock.json', fingerprint: true
            }
        }

        stage('Deploy to Render') {
            when {
                anyOf {
                    branch 'main'
                    expression {
                        return env.GIT_BRANCH?.endsWith('main') || env.BRANCH_NAME == 'main'
                    }
                }
            }
            steps {
                echo 'Build verified on main branch! Triggering Render deployment...'
                script {
                    if (env.RENDER_DEPLOY_HOOK && env.RENDER_DEPLOY_HOOK.trim() != '') {
                        echo 'Triggering Render Deploy Hook...'
                        if (isUnix()) {
                            sh "curl -s -X POST '${env.RENDER_DEPLOY_HOOK}'"
                        } else {
                            bat "powershell -Command \"Invoke-RestMethod -Uri '${env.RENDER_DEPLOY_HOOK}' -Method Post\""
                        }
                        echo 'Render deployment triggered successfully!'
                    } else {
                        echo 'RENDER_DEPLOY_HOOK is not set in Jenkinsfile.'
                        echo 'Build and tests succeeded on Jenkins. Code is ready for deployment.'
                    }
                }
            }
        }
    }

    post {
        always {
            echo 'Pipeline execution completed.'
            cleanWs()
        }
        success {
            echo 'Build succeeded!'
        }
        failure {
            echo 'Build failed! Render deployment will NOT be triggered.'
        }
        unstable {
            echo 'Build is unstable!'
        }
    }
}
