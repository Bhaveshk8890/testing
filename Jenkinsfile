pipeline {
    agent any

    environment {
        AWS_REGION        = "ap-south-1"
        ECR_REPO          = "123456789012.dkr.ecr.ap-south-1.amazonaws.com/my-app"
        IMAGE_NAME        = "my-app"
        SONARQUBE_SERVER  = "SonarQube"
        HELM_RELEASE_NAME = "my-app-release"
        K8S_NAMESPACE     = "prod"
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/myorg/my-app.git'
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv("${SONARQUBE_SERVER}") {
                    sh '''
                      mvn clean verify sonar:sonar \
                        -Dsonar.projectKey=my-app \
                        -Dsonar.host.url=$SONAR_HOST_URL \
                        -Dsonar.login=$SONAR_AUTH_TOKEN
                    '''
                }
            }
        }

        stage("Quality Gate") {
            steps {
                timeout(time: 2, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Docker Build & Push') {
            steps {
                script {
                    sh '''
                      aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REPO
                      docker build -t $IMAGE_NAME:$BUILD_NUMBER .
                      docker tag $IMAGE_NAME:$BUILD_NUMBER $ECR_REPO:$BUILD_NUMBER
                      docker push $ECR_REPO:$BUILD_NUMBER
                    '''
                }
            }
        }

        stage('Helm Deploy') {
            steps {
                sh '''
                  helm upgrade --install $HELM_RELEASE_NAME ./helm-chart \
                    --namespace $K8S_NAMESPACE \
                    --set image.repository=$ECR_REPO \
                    --set image.tag=$BUILD_NUMBER
                '''
            }
        }
    }
}
