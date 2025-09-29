lssMvcApp.controllerProvider.register("EmailTypesCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Email Types");

    var Env = localStorageService.get("userProfileData").EnvId;
    var emailTypeDescVal;
    var emailTypeCdVal;
    var preventAction = false;

    $scope.emailTypesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Email Types Grid Export', 'emailTypesGrid'));
    //$scope.Labels = GetScreenLocalizationLabels("AdminEmailTypes");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.emailTypesSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $.ajax({
                    url: getEmailTypes,
                    dataType: "json",
                    data: {
                        envId: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },

            create: function (options) {
                preventAction = false;
                var item = options.data;
                emailTypeDescVal = item.EMAIL_TYPE_DESC;
                emailTypeCdVal = item.EMAIL_TYPE_CD;
                $.ajax({
                    url: insertEmailTypes,
                    data: {
                        envId: Env,
                        emailTypeCd: emailTypeCdVal,
                        emailTypeDesc: emailTypeDescVal
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        var grid = $("#emailTypesGrid").data("kendoGrid")
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of PRIMARY KEY constraint") !== -1 ||  result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorEmailTypeExists.replace("[emailTypeCdVal]", emailTypeCdVal),
                                title: "Error"
                            });
                        }
                    }
                });
            },

            update: function (options) {
                preventAction = false;
                var item = options.data;
                emailTypeDescVal = item.EMAIL_TYPE_DESC;
                emailTypeCdVal = item.EMAIL_TYPE_CD;
                $.ajax({
                    url: updateEmailTypes,
                    data: {
                        envId: Env,
                        emailTypeCd: emailTypeCdVal,
                        emailTypeDesc: emailTypeDescVal,
                        oldEmailTypeCd: $scope.oldEmailTypeCdG
                    },
                    async: false,
                    dataType:'json',
                    cache: false,
                    success: function (result) {
                        if (result == 1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorEmailTypeExists.replace("[emailTypeCdVal]", emailTypeCdVal),
                                title: "Error"
                            });
                        }

                        var grid = $("#emailTypesGrid").data("kendoGrid")
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("REFERENCE constraint") !== -1 || result.responseText.indexOf("An error has occurred.") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgKeyConsUpdate,
                                title: "Error"
                            });
                        }
                    }
                });
            }

        },

        schema: {
            model: {
                id: "EMAIL_TYPE_CD",
                fields: {
                    EMAIL_TYPE_CD: { type: "string", validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.ErrorBlankEmailTypeCd } } },
                    EMAIL_TYPE_DESC: { type: "string", validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.ErrorBlankEmailTypeDesc } } }
                }
            }
        },
        pageSize: $scope.emailTypesGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.emailTypesGridOptions.dataSource = $scope.emailTypesSource;

    $scope.emailTypesGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.emailTypesGridOptions.dataBound = datalength;
    $scope.emailTypesGridOptions.autobind = true;
    $scope.emailTypesGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.emailTypesGridOptions.columns = [
                { field: "EMAIL_TYPE_CD", title: $scope.Labels.LabelEmailTypeCd },
                { field: "EMAIL_TYPE_DESC", title: $scope.Labels.LabelEmailTypeDesc },
                {
                    command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                      { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px"
                }
    ];


    $scope.emailTypesGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.emailTypesGridOptions.cancel = function () {
        preventAction = false;
    };
    //$scope.emailTypesGridOptions.dataBound = function () {
    //    preventAction = false;
    //};

    function ValidateField(input) {
        if (input.is("[data-bind='value:EMAIL_TYPE_CD']") && input.val().length > 5) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorLengthEmailTypeCd);
            return false;
        }

        if (input.is("[data-bind='value:EMAIL_TYPE_CD']") && input.val().indexOf(' ') != -1) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorSpacesEmailTypeCd);
            return false;
        }

        if (input.is("[data-bind='value:EMAIL_TYPE_DESC']") && input.val().length > 200) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorLengthEmailTypeDesc);
            return false;
        }
        return true;
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var demailTypeCd = dataItem.EMAIL_TYPE_CD;
        var demailTypeDesc = dataItem.EMAIL_TYPE_DESC;
        bootbox.dialog({
            message: $scope.Labels.ErrorDeleteEmailType.replace("[demailTypeDesc]", demailTypeDesc),
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteEmailTypes,
                            data: {
                                envId: Env,
                                emailTypeCd: demailTypeCd
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#emailTypesGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("REFERENCE constraint") !== -1 ||  result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.ErrorMsgKeyCons,
                                        title: "Error"
                                    });
                                }
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });
    }

    function datalength(kendoEvent) {
        commonLssService.CheckGrid('LSS Email Types Grid Export', 'emailTypesGrid');
        preventAction = false;
    }

    // Function to capture event on click of edit and before update
    $scope.emailTypesGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            $scope.oldEmailTypeCdG = e.model.EMAIL_TYPE_CD;
        }
        //e.container.css("overflow", "visible");       
        $('#emailTypesGrid').delegate('tr:last .k-invalid', 'focusout', function () {          
            //e.container.closest(".k-grid-content").css("overflow", "visible");
            e.container.closest(".k-grid-content").css("padding-bottom", "27px");
        });
    }
}]);
