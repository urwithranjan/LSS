lssMvcApp.controllerProvider.register("LocaleCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();
    //console.log("in");
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
    $scope.Labels = commonLssService.getCurrentLabels();

    var _envid = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    commonLssService.setTitle($scope.Labels.LocaleScreenTitle);
    var PhoneNumberFormatDatasouce = [{ text: "NONE", value: "NO" }, { text: "US", value: "US" }, { text: "US AND INT", value: "ALL" }];
    var length;
    var data;
    var preventAction = false;
    $scope.localeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig($scope.Labels.LocaleGridTitle, 'localeGrid'));
    $scope.LoadLocaleData = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getlocaleDetails,
                    dataType: "json",
                    data: {
                        envId: _envid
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

            update: function (options) {
                preventAction = false;
                EditLocale(options.data);
            },
            create: function (options) {
                preventAction = false;
                InsertLocaleData(options.data);
            },


        },

        schema: {
            model: {
                id: "La_lDateClass",
                fields: {
                    La_lDateClass: { type: "string", validation: { maxlength: 10 } },
                    La_lCurrency: { validation: {  maxlength: 1 } },
                    La_lDateSeparator: { validation: { maxlength: 1 } },
                    La_lLiterals: { validation: { maxlength: 10 } },
                    Industry_Type_cd: { validation: {  maxlength: 1 } },
                    VALIDATE_PHONE_NBR: { type: "string", defaultValue: "NO" }
                }

            }
        },
        pageSize: $scope.localeGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.localeGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.localeGridOptions.dataBound = function (e) {
        preventAction = false;
    }
    $scope.localeGridOptions.dataSource = $scope.LoadLocaleData;



    $scope.localeGridOptions.columns = [
        {
            field: "La_lDateClass", title: $scope.Labels.LocaleDateClass, editor: DateClassSditor, headerAttributes: { style: "white-space: normal" },
            minResizableWidth: 140
        },

         {
             field: "La_lCurrency", title: $scope.Labels.LocaleCurrency, headerAttributes: { style: "white-space: normal" },
             minResizableWidth: 140
         },
          {
              field: "La_lDateSeparator", title: $scope.Labels.LocaleDateSeparator, headerAttributes: { style: "white-space: normal" },
              minResizableWidth: 140
          },
           {
               field: "La_lLiterals", title: $scope.Labels.LocaleLiterals, headerAttributes: { style: "white-space: normal" },
               minResizableWidth: 140
           },
             {
                 field: "Industry_Type_cd", title: $scope.Labels.LocaleIndustryTypeCode, headerAttributes: { style: "white-space: normal" },
                 minResizableWidth: 140
             },
               {
                   field: "VALIDATE_PHONE_NBR", title: $scope.Labels.LocalePhoneNumberFormat, editor: PhoneNumberFormatDropDownEditor, headerAttributes: { style: "white-space: normal" },
                   minResizableWidth: 140
               },

       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
              {
                  name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem
              },
           ], width: "100px"
       },
    ];


    $scope.localeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.localeGridOptions.autobind = true;
    $scope.localeGridOptions.dataBound = datalength;
    $scope.localeGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid($scope.Labels.LocaleGridTitle, 'localeGrid');
    }

    function InsertLocaleData(options) {
        if (validation(options))
            {
            if (checkDuplicateDateClass("Add", options.La_lDateClass))
                {
                    $.ajax({
                        url: insertLocale,
                        dataType: "json",
                        data: {
                            envId: _envid,
                            LA_LDATECLASS: options.La_lDateClass,
                            LA_LCURRENCY: options.La_lCurrency,
                            LA_LDATESEPARATOR: options.La_lDateSeparator,
                            LA_LLITERALS: options.La_lLiterals,
                            INDUSTRY_TYPE_CD: options.Industry_Type_cd,
                            VALIDATE_PHONE_NBR: $("#phonenumberformat").data("kendoDropDownList").value(),
                            empId: EmployeeId

                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            $scope.RefreshGrid();
                        },
                        error: function (result) {
                            bootbox.alert({
                                message: $scope.Labels.LocaleDuplicateMsg,
                                title: $scope.Labels.LocaleErrorTitle
                            })
                        }
                    });
            }
        }

    }

    function validation(options)
    {
        var strMessage = $scope.Labels.LocaleValidationMsg + "<br>" + "<br>";
        var returnValue = true;

        if (options.La_lDateClass.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.LocaleValidationMsg1 + "<br>"
            returnValue = false;
        }

        if (options.La_lCurrency.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.LocaleValidationMsg2 + "<br>"
            returnValue = false;
        }
        if (options.La_lDateSeparator.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.LocaleValidationMsg3 + "<br>"
            returnValue = false;
        }
        if (options.La_lLiterals.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.LocaleValidationMsg4 + "<br>"
            returnValue = false;
        }

        if (options.Industry_Type_cd.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.LocaleValidationMsg5 + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: $scope.Labels.LocaleAlert })

        return returnValue;
       
    }
    function EditLocale(options) {
        if (validation(options))
        {
                $.ajax({
                    url: updateLocale,
                    dataType: "json",
                    data: {
                        envId: _envid,
                        LA_LDATECLASS: options.La_lDateClass,
                        LA_LCURRENCY: options.La_lCurrency,
                        LA_LDATESEPARATOR: options.La_lDateSeparator,
                        LA_LLITERALS: options.La_lLiterals,
                        INDUSTRY_TYPE_CD: options.Industry_Type_cd,
                        VALIDATE_PHONE_NBR: $("#phonenumberformat").data("kendoDropDownList").value(),
                        empId: EmployeeId

                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        $scope.RefreshGrid();
                    },
                    error: function (result) {
                    }
                });
            }
        
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.LocaleDeleteMsg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: $scope.Labels.LocaleYesLabel,
                    callback: function () {
                        var ldtClass = dataItem.La_lDateClass;
                        $.ajax({
                            url: deleteLocale,
                            data: {
                                envId: _envid,
                                ldtClass: ldtClass,

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.LocaleNoLabel,
                    callback: function () {

                    }
                }
            }
        });

    }

    $scope.localeGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#dateclass").prop("disabled", false);
        } else {
            $scope.phoneNumberFormat = e.model.VALIDATE_PHONE_NBR;
        }
    }

    function DateClassSditor(container, options) {
        $('<input id="dateclass" class="k-textbox" required="required" maxlength="10" disabled type="Text"   name="' + options.field + '"/>')
        .appendTo(container)
    }

    function PhoneNumberFormatDropDownEditor(container, options) {
        $scope.PhoneNumberFormatDatasouce = new kendo.data.DataSource({
            data: PhoneNumberFormatDatasouce
        });
        $('<input id="phonenumberformat" name="' + options.field + '"/>')
          .appendTo(container)
          .kendoDropDownList({
              autoBind: true,
              dataTextField: "text",
              dataValueField: "value",
              dataSource: $scope.PhoneNumberFormatDatasouce,
              dataBound: function (e) {
                  setTimeout(function () {
                      $('#phonenumberformat').data('kendoDropDownList').select(function (dataItem) {
                          return dataItem.value === $scope.phoneNumberFormat;
                      });
                      if ($('#phonenumberformat').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                          $('#phonenumberformat').data('kendoDropDownList').select(0);
                      }
                  });
              }
          });

      
    }

    $scope.RefreshGrid = function ()
    {
        var grid = $("#localeGrid").data("kendoGrid")
        grid.dataSource.read();
    }

    function checkDuplicateDateClass(event, La_lDateClass) {
      
        for (var i = 0; i < length; i++) {
            if (data[i].La_lDateClass.toUpperCase() == La_lDateClass.toUpperCase() && data[i].dirty == false)
            {
                    bootbox.alert({
                        message: $scope.Labels.LocaleDuplicateErrorMsg + '<br />' + '<br />' + "\u2022" + $scope.Labels.LocaleDuplicateErrorMsg1,
                        title: $scope.Labels.LocaleAlert
                    })
                    return false;
                    break;
                }
        }
        return true;

    }
    });
}]);