lssMvcApp.controllerProvider.register("SupportData_ComplianceCommentsCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.OldCommentId = "";
    $scope.OldComplianceCode = "";

    $scope.gridCOMPLIANCE_COMMENTS_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridComplianceComments_DataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                var selectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
                if (selectedTable !== '') {
                    $.ajax({
                        url: getComplianceCommentsAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result !== null)
                                options.success(result);
                            else {
                                options.error(null);
                                $scope.showGridArea = false;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                        },
                        error: function (result) {
                            options.error(result);
                            $scope.showGridArea = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("I", options);
            },
            update: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("U", options);
            }
        },
        //batch: true,
        schema: {
            model: {
                id: "COMPLIANCE_CODE",
                fields: {
                    COMPLIANCE_CODE: { hidden: true },
                    COMPLIANCE_DESC: { hidden: false },
                    COMMENT_ID: { hidden: true },
                    COMMENT: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridCOMPLIANCE_COMMENTS_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridCOMPLIANCE_COMMENTS_Options.dataSource = $scope.gridComplianceComments_DataSource;
    $scope.gridCOMPLIANCE_COMMENTS_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridCOMPLIANCE_COMMENTS_Options.autoBind = false;
    $scope.gridCOMPLIANCE_COMMENTS_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridCOMPLIANCE_COMMENTS_Options.edit = function (e) {
        preventAction = true;

        if (e.model.isNew() == false) {
            $scope.OldCommentId = e.model.COMMENT_ID;
            $scope.OldComplianceCode = e.model.COMPLIANCE_CODE;

            var ddCompCode = $("#ddCompCode").data("kendoDropDownList");
            ddCompCode.value(e.model.COMPLIANCE_CODE);
            ddCompCode.trigger("change");

            var ddComments = $("#ddComments").data("kendoDropDownList");
            ddComments.value(e.model.COMMENT_ID);
            ddComments.trigger("change");
        }
    }
    $scope.gridCOMPLIANCE_COMMENTS_Options.cancel = function (e) { preventAction = false; }
    $scope.gridCOMPLIANCE_COMMENTS_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridCOMPLIANCE_COMMENTS_Options.columns = [
       { field: "COMPLIANCE_DESC", title: $scope.Labels.ComplianceDescription, editor: CompCodesListEditor },
       { field: "COMMENT", title: $scope.Labels.Comment, editor: CommentsListEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var isValid = ValidateData();
        if (isValid) {
            var _data = PrepareData(flag, options.data);
            $scope.AlterSupportTableData(flag, _data);

            var gridName = '#grid' + $scope.SelectedTable;
            var grid = $(gridName).data("kendoGrid");
            grid.dataSource.read();
        }
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.COMPLIANCE_CODE;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData() {
        var isValid = false;

        if ($("#ddCompCode").data("kendoDropDownList") !== null)
            selComplianceCode = $("#ddCompCode").data("kendoDropDownList").value();

        if ($("#ddComments").data("kendoDropDownList") !== null)
            selComment = $("#ddComments").data("kendoDropDownList").value();

        if (selComplianceCode === "" || selComment === "") {
            bootbox.dialog({
                message: $scope.Labels.CompCodeSelectValidation,
                title: $scope.Labels.alertTitle,
                buttons: {
                    Ok: {
                        label: "Ok"
                    }
                }
            });
            return isValid;
        }

        return true;
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var complianceCode = "";
        var commentId = "";

        if (alterFlag !== "D") {
            if ($("#ddCompCode").data("kendoDropDownList") !== null)
                complianceCode = $("#ddCompCode").data("kendoDropDownList").value();

            if ($("#ddComments").data("kendoDropDownList") !== null)
                commentId = $("#ddComments").data("kendoDropDownList").value();
        }

        if (alterFlag === "I") {
            sData = complianceCode + "##" + commentId + "##0##0";
        }
        else if (alterFlag === "U") {
            sData = complianceCode + "##" + commentId + "##" + $scope.OldCommentId + "##" + $scope.OldComplianceCode;
        }
        else if (alterFlag === "D") {
            sData = dataItem.COMPLIANCE_CODE + "##" + dataItem.COMMENT_ID + "##0";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.CommentsList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getCommentsLookupAPI,
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.ComplianceCodesList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getComplianceCodesLookupAPI,
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    function CommentsListEditor(container, options) {
        $('<input id="ddComments" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "COMMENT",
                                dataValueField: "COMMENT_ID",
                                dataSource: $scope.CommentsList,
                            })
    }

    function CompCodesListEditor(container, options) {
        $('<input id="ddCompCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: false,
                            dataTextField: "COMPLIANCE_DESC",
                            dataValueField: "COMPLIANCE_CD",
                            dataSource: $scope.ComplianceCodesList,
                        });
    }
    //--------------- END - edit templates ----------------------

}]);