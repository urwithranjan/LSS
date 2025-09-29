lssMvcApp.controllerProvider.register("SecQuestionsController", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', 'lssAPIFactory', function ($scope, commonLssService, $http, $stateParams, $state, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("User Security Questions");
    $scope.Labels = commonLssService.getCurrentLabels();

    var preventAction = false;
    $scope.secQuestionsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS User Security Questions', 'secQuestionsGrid'));
    $scope.LoadSecQuestionsData = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getSecurityQuestions,
                    dataType: "json",
                    data: {},
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }

                });


            },

            update: function (options) {
                preventAction = false;
                EditSecurityQuestion(options.data);


            },
            create: function (options) {
                preventAction = false;
                InsertSecurityQuestion(options.data);


            },


        },

        schema: {
            model: {
                id: "QuestionId",
                fields: {
                    QuestionId: { editable: false, nullable: false },              // Hard coded value need to check how we can get selected value. 
                    Question: { validation: { required: true }, defaultValue: "", nullable: false },

                }

            }
        },
        pageSize: $scope.secQuestionsGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }

    });


    $scope.secQuestionsGridOptions.dataSource = $scope.LoadSecQuestionsData;



    $scope.secQuestionsGridOptions.columns = [
        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
            ], width: "50px"
        },
        {
            field: "Question", title: $scope.Labels.Question, headerAttributes: { style: "white-space: normal" }, width: "500px"
        },
    ];

    $scope.secQuestionsGridOptions.toolbar = [{ name: "create", text: "Add New Security Question" }];
    $scope.secQuestionsGridOptions.autobind = true;
    $scope.secQuestionsGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    function InsertSecurityQuestion(options) {
        if (!options.Question) {
            bootbox.alert({
                message: $scope.Labels.QuestionMissing,
                title: $scope.Labels.Error
            });
            return false;
        }
        else {
            lssAPIFactory.lssAPIConnect('POST', postSecurityQuestions,
                { question: options.Question })
                .success(function (result) {
                    var grid = $("#secQuestionsGrid").data("kendoGrid");
                    grid.dataSource.read();

                })
                .error(function (result) {
                    bootbox.alert({
                        message: result.responseText,
                        title: "Error"
                    });
                })
        }
    }

    function EditSecurityQuestion(options) {
        if (!options.Question) {
            bootbox.alert({
                message: $scope.Labels.QuestionMissing,
                title: $scope.Labels.Error
            });
            return false;
        }
        else {
            lssAPIFactory.lssAPIConnect('POST', putSecurityQuestions,
                { questionId: options.QuestionId, question: options.Question })
                .success(function (result) {
                    var grid = $("#secQuestionsGrid").data("kendoGrid");
                    grid.dataSource.read();

                })
                .error(function (result) {
                    bootbox.alert({
                        message: result.responseText,
                        title: "Error"
                    });
                })
        }
    }

    $scope.secQuestionsGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.secQuestionsGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS User Security Questions', 'secQuestionsGrid');
        preventAction = false;
    }
    $scope.secQuestionsGridOptions.edit = function (e) {
        preventAction = true;
    }
}]);